import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const folder = mkdtempSync(join(tmpdir(), 'forge-'));
after(() => rmSync(folder, { recursive: true }));
const run = (...args) => spawnSync(process.execPath, ['bin/forge.js', ...args], { cwd: root, encoding: 'utf8', input: '' });

test('new, check, play and report work together', () => {
  const file = join(folder, 'game.json');
  assert.equal(run('new', file, '--title', 'Tide', '--starter', 'explore-learn-open', '--drives', 'unpredictability, meaning').status, 0);
  assert.deepEqual(JSON.parse(readFileSync(file)).drives, { unpredictability: 8, meaning: 7 });

  const check = run('check', file);
  assert.equal(check.status, 0);
  assert.match(check.stdout, /0 errors, 0 warnings, \d+ questions/);
  assert.match(run('play', file).stdout, /Lamp oil[\s\S]*win "finish"/);
  assert.match(run('report', file).stdout, /^# Tide/);
});

test('new and report make the folder they write to', () => {
  const file = join(folder, 'games/2026/tide.json');
  assert.equal(run('new', file, '--title', 'Tide', '--starter', 'explore-learn-open').status, 0);
  assert.equal(run('report', file, '--out', join(folder, 'reports/tide.md')).status, 0);
  assert.match(readFileSync(join(folder, 'reports/tide.md'), 'utf8'), /^# Tide/);
});

test('play lines up its columns when names are in Chinese', () => {
  const file = join(folder, 'chinese.json');
  const design = JSON.parse(readFileSync(join(root, 'examples/lantern-keepers.json')));
  design.resources[0].name = '燈火';
  writeFileSync(file, JSON.stringify(design));
  const rows = run('play', file).stdout.split('\n').slice(2, 3 + design.resources.length);
  // A Chinese character takes two columns.
  const widths = rows.map((row) => row.replace(/\p{Script=Han}/gu, 'xx').length);
  assert.equal(new Set(widths).size, 1, rows.join('\n'));
});

test('play copes with a design that counts nothing', () => {
  const file = join(folder, 'nothing.json');
  writeFileSync(file, JSON.stringify({
    format: 1, title: 'Wave', kind: 'game', pitch: 'Wave.', resources: [], rules: [],
    actions: [{ id: 'wave', name: 'Wave', does: 'Wave.' }], loops: [{ id: 'l', name: 'Waving', scale: 'moment', steps: ['wave'] }],
  }));
  const { status, stdout } = run('play', file);
  assert.equal(status, 0);
  assert.doesNotMatch(stdout, /NaN|Infinity/);
});

test('every id that can stand after a finding can be explained', () => {
  for (const id of ['open-loop', 'bad-format', 'unused-accept']) assert.match(run('explain', id).stdout, /What to do: /, id);
});

test('files are not replaced by accident', () => {
  const file = join(folder, 'mine.json');
  writeFileSync(file, 'mine');
  const args = ['new', file, '--title', 'x', '--starter', 'draft-play-score'];
  assert.equal(run(...args).status, 2);
  assert.equal(readFileSync(file, 'utf8'), 'mine');
  assert.equal(run(...args, '--force').status, 0);
});

test('exit codes suit a build', () => {
  assert.equal(run('check', 'examples/gem-rush.json').status, 0);
  assert.equal(run('check', 'examples/gem-rush.json', '--strict').status, 1);
  const file = join(folder, 'broken.json');
  writeFileSync(file, '{"format": 1}');
  assert.equal(run('check', file).status, 1);
  assert.equal(JSON.parse(run('check', file, '--json').stdout).findings[0].level, 'error');
});

test('mistakes get a message and no stack trace', () => {
  const mistakes = [['check'], ['check', 'missing.json'], ['nope'], ['new'], ['new', join(folder, 'a.json')], ['cards', 'fun'],
    ['explain', 'nope'], ['explain'], ['play', 'examples/night-market.json', '--sessions', '0'], ['--nope'],
    ['new', join(folder, 'b.json'), '--title', 'x', '--starter', 'nope'], ['toString'], ['mcp', 'package.json']];
  for (const args of mistakes) {
    const { status, stderr } = run(...args);
    assert.equal(status, 2, args.join(' '));
    assert.ok(stderr.trim(), args.join(' '));
    assert.doesNotMatch(stderr, /\n\s+at /, args.join(' '));
  }
});
