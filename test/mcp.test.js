import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { writeMcpServer } from '../src/scaffold.js';
import { cleanDesign, readJson } from './helpers.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const installed = existsSync(join(root, 'node_modules/@modelcontextprotocol/client'));
const base = mkdtempSync(join(tmpdir(), 'forge-mcp-'));
after(() => rmSync(base, { recursive: true, force: true }));

test('the folder is ready to install, and its examples hold together', () => {
  const { folder, name } = writeMcpServer(join(base, 'My Forge!'));
  assert.equal(name, 'my-forge');
  const settings = JSON.parse(readFileSync(join(folder, 'package.json')));
  assert.equal(join(folder, settings.dependencies['game-loop-forge'].slice('file:'.length)), join(root, '.'));
  for (const readme of ['README.md', 'README.zh-TW.md']) assert.doesNotMatch(readFileSync(join(folder, readme), 'utf8'), /\{\{/);
});

test('refreshing the folder keeps what belongs to its owner', () => {
  const { folder } = writeMcpServer(join(base, 'refresh'));
  for (const file of ['my-tools.js', 'my-cards.json', 'package.json', 'server.js']) writeFileSync(join(folder, file), 'changed');
  rmSync(join(folder, 'my-starters'), { recursive: true });
  writeMcpServer(folder);
  for (const file of ['my-tools.js', 'my-cards.json', 'package.json']) assert.equal(readFileSync(join(folder, file), 'utf8'), 'changed', file);
  assert.notEqual(readFileSync(join(folder, 'server.js'), 'utf8'), 'changed');
  assert.ok(!existsSync(join(folder, 'my-starters')), 'deleted examples stay deleted');
});

describe('a running server', { skip: !installed && 'run npm install first' }, () => {
  let client;
  let folder;
  const call = async (name, args = {}) => {
    const result = await client.callTool({ name, arguments: args });
    return { text: result.content.map((part) => part.text).join('\n'), failed: Boolean(result.isError) };
  };

  before(async () => {
    ({ folder } = writeMcpServer(join(base, 'live')));
    mkdirSync(join(folder, 'node_modules'));
    for (const name of ['@modelcontextprotocol', 'zod']) symlinkSync(join(root, 'node_modules', name), join(folder, 'node_modules', name), 'junction');
    symlinkSync(root, join(folder, 'node_modules/game-loop-forge'), 'junction');
    const { Client } = await import('@modelcontextprotocol/client');
    const { StdioClientTransport } = await import('@modelcontextprotocol/client/stdio');
    client = new Client({ name: 'test', version: '1.0.0' });
    // Started from another folder, as AI apps do.
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(folder, 'server.js')], cwd: tmpdir(), stderr: 'ignore' }));
  });
  after(() => client?.close());

  test('every tool says what it does and whether it writes', async () => {
    const { tools } = await client.listTools();
    assert.ok(tools.some((tool) => tool.name === 'my_playtest_sheet'));
    for (const tool of tools) {
      assert.ok(tool.title && tool.description, tool.name);
      assert.equal(tool.annotations.readOnlyHint, !['forge_new_design', 'forge_save_design'].includes(tool.name), tool.name);
    }
    assert.match(client.getInstructions(), /forge_new_design/);
  });

  test('a design can be made, checked, played, edited and written out', async () => {
    const made = await call('forge_new_design', { name: 'tide', title: 'Tide', starter: 'explore-learn-open', drives: ['ownership', 'meaning'] });
    assert.match(made.text, /Saved as "tide"/);
    const file = join(folder, 'designs/tide.json');
    const design = JSON.parse(readFileSync(file));
    assert.equal(design.ownCards[0].id, 'house-special', 'the person\'s own card is used first');

    assert.match((await call('forge_list_designs')).text, /- tide/);
    assert.match((await call('forge_check_design', { name: 'tide' })).text, /question: /);
    assert.match((await call('forge_play_design', { name: 'tide', sessions: 12 })).text, /session \| 1 \|[\s\S]*Lamp oil/);
    assert.match((await call('forge_write_report', { name: 'tide' })).text, /^# Tide/);
    assert.match((await call('my_playtest_sheet', { name: 'tide' })).text, /did they stop to think/);

    const edited = { ...JSON.parse((await call('forge_read_design', { name: 'tide' })).text), title: 'High Tide' };
    const refused = await call('forge_save_design', { name: 'tide', design: edited });
    assert.ok(refused.failed);
    assert.match(refused.text, /already exists/);
    assert.equal(JSON.parse(readFileSync(file)).title, 'Tide');
    assert.ok(!(await call('forge_save_design', { name: 'tide', design: edited, replace: true })).failed);
    assert.equal(JSON.parse(readFileSync(file)).title, 'High Tide');
  });

  test('a broken design is explained and not saved', async () => {
    const design = cleanDesign();
    design.loops[0].steps = ['fly'];
    const { text, failed } = await call('forge_save_design', { name: 'broken', design });
    assert.ok(failed);
    assert.match(text, /Not saved[\s\S]*mentions "fly"/);
    assert.ok(!existsSync(join(folder, 'designs/broken.json')));
  });

  test('names cannot reach outside the designs folder', async () => {
    for (const name of ['../my-cards', '..', '/etc/passwd', 'a/b', 'a\\b', '', 'x.json']) {
      for (const [tool, args] of [['forge_read_design', {}], ['forge_save_design', { design: cleanDesign(), replace: true }]]) {
        const { text, failed } = await call(tool, { name, ...args });
        assert.ok(failed, `${tool} ${name}`);
        assert.match(text, /cannot be a design name/);
      }
    }
  });

  test('cards and starters can change while the server runs, and mistakes are named', async () => {
    writeFileSync(join(folder, 'my-starters/reading.json'), JSON.stringify(readJson('examples/slow-reader.json')));
    assert.match((await call('forge_list_starters')).text, /- reading \(product\): Slow Reader/);
    assert.match((await call('forge_new_design', { name: 'next', title: 'Next', starter: 'reading' })).text, /Saved/);

    writeFileSync(join(folder, 'my-cards.json'), '[{ "id": "x" }]');
    const card = await call('forge_new_design', { name: 'other', title: 'Other', starter: 'reading' });
    assert.ok(card.failed);
    assert.match(card.text, /cards\[0\] is missing "name"/);

    writeFileSync(join(folder, 'my-cards.json'), '[');
    const json = await call('forge_list_cards');
    assert.ok(json.failed);
    assert.match(json.text, /Could not read .*my-cards\.json/);
    writeFileSync(join(folder, 'my-cards.json'), '[]');

    writeFileSync(join(folder, 'my-starters/half.json'), '{"title":"Half"}');
    assert.match((await call('forge_list_starters')).text, /my-starters\/half\.json is not a complete design/);
    rmSync(join(folder, 'my-starters/half.json'));
  });
});
