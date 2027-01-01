import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { text as readAll } from 'node:stream/consumers';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { forgeDependency, installedFromNpm, writeMcpServer } from '../src/scaffold.js';
import { cleanDesign, readJson } from './helpers.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const installed = existsSync(join(root, 'node_modules/@modelcontextprotocol/client'));
const base = mkdtempSync(join(tmpdir(), 'forge-mcp-'));
after(() => rmSync(base, { recursive: true, force: true }));

test('the folder is ready to install, and its examples hold together', () => {
  const { folder, name } = writeMcpServer(join(base, 'My Forge!'));
  assert.equal(name, 'my-forge');
  const settings = JSON.parse(readFileSync(join(folder, 'package.json')));
  assert.equal(resolve(folder, settings.dependencies['game-loop-forge'].slice('file:'.length)), resolve(root));
  for (const readme of ['README.md', 'README.zh-TW.md']) assert.doesNotMatch(readFileSync(join(folder, readme), 'utf8'), /\{\{/);
});

test('a forge installed from npm asks npm for itself, because its own folder may be a cache', () => {
  const version = JSON.parse(readFileSync(join(root, 'package.json'))).version;
  const cached = join(base, 'cache', 'node_modules', 'game-loop-forge');
  mkdirSync(cached, { recursive: true });
  writeFileSync(join(cached, 'package.json'), JSON.stringify({ version }));
  assert.equal(installedFromNpm(cached), true);
  assert.equal(installedFromNpm(String.raw`C:\Users\me\AppData\npm-cache\_npx\1a2b\node_modules\game-loop-forge`), true);
  assert.equal(installedFromNpm(join(base, 'clone', 'game-loop-forge')), false);
  assert.equal(forgeDependency(join(base, 'mine'), cached), `^${version}`);
});

test('refreshing the folder keeps what belongs to its owner', () => {
  const { folder } = writeMcpServer(join(base, 'refresh'));
  for (const file of ['my-tools.js', 'my-cards.json', 'package.json', 'server.js']) writeFileSync(join(folder, file), 'changed');
  rmSync(join(folder, 'my-starters'), { recursive: true });
  writeMcpServer(folder);
  for (const file of ['my-tools.js', 'my-cards.json', 'package.json']) assert.equal(readFileSync(join(folder, file), 'utf8'), 'changed', file);
  assert.notEqual(readFileSync(join(folder, 'server.js'), 'utf8'), 'changed');
  assert.ok(!existsSync(join(folder, 'my-starters')), 'deleted examples stay deleted');
  rmSync(join(folder, 'server.js'));
  writeMcpServer(folder);
  assert.equal(readFileSync(join(folder, 'my-tools.js'), 'utf8'), 'changed', 'a missing server.js does not make the folder new');
  assert.ok(existsSync(join(folder, 'server.js')));
});

describe('a running server', { skip: !installed && 'run npm install first' }, () => {
  let client;
  let folder;
  let start;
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
    // Started from another folder, as AI apps do.
    start = async (stderr) => {
      const started = new Client({ name: 'test', version: '1.0.0' });
      const transport = new StdioClientTransport({ command: process.execPath, args: [join(folder, 'server.js')], cwd: tmpdir(), stderr });
      const said = transport.stderr && readAll(transport.stderr);
      try {
        await started.connect(transport);
        return { client: started };
      } catch {
        await started.close();
        return { said: await said };
      }
    };
    ({ client } = await start('ignore'));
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

  test('an AI can test a design, and has to say so when it moves the goalposts', async () => {
    const design = readJson('examples/lantern-keepers.json');
    assert.match((await call('forge_save_design', { name: 'lantern', design })).text, /Tests:[\s\S]*4 of 4 tests hold/);
    assert.match((await call('forge_run_tests', { name: 'lantern' })).text, /4 of 4 tests hold/);
    const table = (await call('forge_compare_values', { name: 'lantern', field: 'ember.cap', values: [40, 80] })).text;
    assert.match(table, /ember\.cap \| 40 \| 80\nwin "all-lit" \| never \| 100%/);
    assert.ok((await call('forge_compare_values', { name: 'lantern', field: 'nope.cap', values: [1] })).failed);

    const { people } = design;
    design.people = people.map((person) => (person.id === 'busy-parent' ? { ...person, player: { stopsAfter: 40 } } : person));
    const recast = await call('forge_save_design', { name: 'lantern', design, replace: true });
    assert.match(recast.text, /what its tests ask for: "busy-parent" was changed\. Tell the person/);
    design.people = people;
    await call('forge_save_design', { name: 'lantern', design, replace: true });

    design.resources.find((resource) => resource.id === 'ember').cap = 40;
    const worse = await call('forge_save_design', { name: 'lantern', design, replace: true });
    assert.match(worse.text, /FAIL/);
    assert.doesNotMatch(worse.text, /Tell the person/);
    design.tests[0].expect.pop();
    const moved = await call('forge_save_design', { name: 'lantern', design, replace: true });
    assert.match(moved.text, /"patient-keeper" was changed\. Tell the person/);
    delete design.tests;
    assert.match((await call('forge_save_design', { name: 'lantern', design, replace: true })).text, /"patient-keeper" was removed/);
    assert.match((await call('forge_run_tests', { name: 'lantern' })).text, /No tests yet/);
  });

  test('a damaged file can be replaced, and the person hears about it', async () => {
    for (const damage of ['null', '{"tests": null}', '{"tests": {"a": 1}}', '{"tests": [null]}', '{"title":']) {
      writeFileSync(join(folder, 'designs/damaged.json'), damage);
      const { text, failed } = await call('forge_save_design', { name: 'damaged', design: cleanDesign(), replace: true });
      assert.ok(!failed, `${damage}: ${text}`);
      assert.match(text, /Saved as "damaged"[\s\S]*could not be read/, damage);
    }
  });

  test('a design with tests is not called finished before they are run', async () => {
    await call('forge_save_design', { name: 'tested', design: readJson('examples/lantern-keepers.json') });
    assert.match((await call('forge_check_design', { name: 'tested' })).text, /Nothing to fix\. What is left are its tests, see forge_run_tests/);
  });

  test('a nationwide design starts from its conditions', async () => {
    assert.match((await call('forge_list_conditions')).text, /- time-orientation[\s\S]*- societal-safety/);
    const { text } = await call('forge_new_design', { name: 'ready', title: 'Ready', starter: 'join-see-shape', nation: 'Halvora' });
    assert.match(text, /What matters most for Halvora/);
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

  test('names can be in any language', async () => {
    for (const name of ['夜市', 'My Game', '2048', 'Cafe\u0301']) {
      assert.match((await call('forge_save_design', { name, design: cleanDesign() })).text, /Saved as/, name);
      assert.ok(!(await call('forge_check_design', { name })).failed, name);
    }
    writeFileSync(join(folder, 'my-starters/夜市.json'), JSON.stringify(readJson('examples/night-market.json')));
    for (const starter of ['夜市', 'draft-play-score']) {
      assert.match((await call('forge_new_design', { name: `from ${starter}`, title: 'Next', starter })).text, /Saved as/, starter);
    }
    rmSync(join(folder, 'my-starters/夜市.json'));
  });

  test('a card of their own can be added by following the tool description', async () => {
    const { text } = await call('forge_list_cards', { drive: 'ownership' });
    const card = JSON.parse(text.match(/house-special \(their own\): (\{.*\})/)[1]);
    const design = cleanDesign();
    design.ownCards = [card];
    design.actions[0].cards = [card.id];
    assert.match((await call('forge_save_design', { name: 'with-card', design })).text, /Saved as/);
  });

  test('messages only point at things the tools can reach', async () => {
    const design = cleanDesign();
    design.kind = 'gamee';
    assert.match((await call('forge_save_design', { name: 'bad', design })).text, /forge_describe_format lists every field/);
    await call('forge_new_design', { name: 'no-when', title: 'x', starter: 'draft-play-score' });
    assert.match((await call('forge_play_design', { name: 'no-when' })).text, /No win, lose or end rule has a "when"/);
    assert.match((await call('forge_explain_check', { check: 'unused-accept' })).text, /Delete the entry/);
  });

  test('a mistake in my-tools.js says what and where', async () => {
    const file = join(folder, 'my-tools.js');
    const good = readFileSync(file, 'utf8');
    writeFileSync(file, good.replace('z.string()', 'z.strng()'));
    const { said } = await start('pipe');
    writeFileSync(file, good);
    assert.match(said, /z\.strng is not a function[\s\S]*my-tools\.js:\d+/);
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
    assert.match((await call('forge_list_starters')).text, /my-starters\/half\.json is not a complete design: .*missing "rules"/);
    rmSync(join(folder, 'my-starters/half.json'));
  });
});
