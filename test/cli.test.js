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
// In a terminal the test runner asks for colours, and the tests compare plain text.
const env = { ...process.env, FORCE_COLOR: '0' };
const run = (...args) => spawnSync(process.execPath, ['bin/forge.js', ...args], { cwd: root, encoding: 'utf8', input: '', env });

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

test('test says what holds, and fails a build when something does not', () => {
  const good = run('test', 'examples/lantern-keepers.json');
  assert.equal(good.status, 0, good.stdout);
  assert.match(good.stdout, /3 of 3 tests hold/);

  const file = join(folder, 'tested.json');
  const design = JSON.parse(readFileSync(join(root, 'examples/lantern-keepers.json')));
  design.resources.find((resource) => resource.id === 'ember').cap = 40;
  writeFileSync(file, JSON.stringify(design));
  const bad = run('test', file);
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /FAIL {2}Someone who plays every night[\s\S]*✗ The rule "all-lit" comes up in 0% of plays, wanted 90% to 100%/);
  assert.equal(JSON.parse(run('test', file, '--json').stdout)[0].passed, false);

  delete design.tests;
  writeFileSync(file, JSON.stringify(design));
  const none = run('test', file);
  assert.equal(none.status, 0);
  assert.deepEqual(JSON.parse(run('test', file, '--json').stdout), []);
  assert.match(run('play', file).stdout, /win "all-lit": never/);
  assert.ok(Array.isArray(JSON.parse(`{${none.stdout.slice(none.stdout.indexOf('"tests"'))}}`).tests), 'the suggestion can be pasted');
});

test('compare puts values side by side', () => {
  const { status, stdout } = run('compare', 'examples/lantern-keepers.json', 'ember.cap', '40', '80');
  assert.equal(status, 0);
  assert.match(stdout, /ember\.cap +40 +80\nwin "all-lit" +never +100%, session 22/);
  const guide = readFileSync(join(root, 'docs/simulation.md'), 'utf8').replaceAll('\r', '');
  assert.ok(guide.includes(run('compare', 'examples/lantern-keepers.json', 'ember.cap', '40', '60', '80').stdout.trimEnd()), 'docs/simulation.md shows the real output');
  assert.match(run('compare', 'examples/lantern-keepers.json', 'ember.cap', '20', '30').stdout, /win "all-lit" +never +never/);
  const broken = run('compare', 'examples/lantern-keepers.json', 'ember.cap', '80', 'true');
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /ember\.cap cannot be true/);
});

test('nation lists what can be scored, and new can start with a place', () => {
  assert.match(run('nation').stdout, /time-orientation[\s\S]*societal-safety/);
  const file = join(folder, 'nation.json');
  assert.equal(run('new', file, '--title', 'Ready', '--starter', 'join-see-shape', '--nation', 'Halvora').status, 0);
  assert.equal(JSON.parse(readFileSync(file)).nation.place, 'Halvora');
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
  for (const command of ['check', 'test']) assert.equal(JSON.parse(run(command, file, '--json').stdout).findings[0].level, 'error', command);
});

test('check, play, test and report reject extra files', () => {
  for (const command of ['check', 'play', 'test', 'report']) {
    const { status, stdout, stderr } = run(command, 'examples/slow-reader.json', 'does-not-exist.json');
    assert.equal(status, 2, command);
    assert.match(stderr, /accepts only one file/, command);
    assert.equal(stdout, '', command);
  }
});

test('compare accepts a field and multiple values after the design file', () => {
  const { status, stdout, stderr } = run('compare', 'examples/slow-reader.json', 'sitting.cap', '20', '40');
  assert.equal(status, 0, stderr);
  assert.match(stdout, /^sitting\.cap +20 +40$/m);
});

test('cards filters by phase and omits drives with no matching cards', () => {
  const all = run('cards');
  assert.equal(all.status, 0);
  assert.match(all.stdout, /1\. Epic Meaning & Calling \(meaning\)/);
  assert.match(all.stdout, /8\. Loss & Avoidance \(avoidance\)/);

  const onboarding = run('cards', '--phase', 'onboarding');
  assert.equal(onboarding.status, 0, onboarding.stderr);
  const cardsData = JSON.parse(readFileSync(join(root, 'data/cards.json'), 'utf8'));
  const drivesData = JSON.parse(readFileSync(join(root, 'data/octalysis.json'), 'utf8')).drives;
  for (const card of cardsData) {
    const pattern = new RegExp(`^   ${card.id}  `, 'm');
    if (card.phases.includes('onboarding')) assert.match(onboarding.stdout, pattern, card.id);
    else assert.doesNotMatch(onboarding.stdout, pattern, card.id);
  }
  for (const drive of drivesData) {
    const hasMatch = cardsData.some((card) => card.drive === drive.id && card.phases.includes('onboarding'));
    const heading = `${drive.number}. ${drive.name} (${drive.id})`;
    if (hasMatch) assert.ok(onboarding.stdout.includes(heading), drive.id);
    else assert.ok(!onboarding.stdout.includes(heading), `${drive.id} should not print an empty heading`);
  }

  const socialEndgame = run('cards', 'social', '--phase', 'endgame');
  assert.equal(socialEndgame.status, 0, socialEndgame.stderr);
  assert.ok(socialEndgame.stdout.includes('5. Social Influence & Relatedness (social)'));
  assert.ok(!socialEndgame.stdout.includes('1. Epic Meaning & Calling (meaning)'));
  for (const card of cardsData.filter((c) => c.drive === 'social')) {
    const pattern = new RegExp(`^   ${card.id}  `, 'm');
    if (card.phases.includes('endgame')) assert.match(socialEndgame.stdout, pattern, card.id);
    else assert.doesNotMatch(socialEndgame.stdout, pattern, card.id);
  }

  const badPhase = run('cards', '--phase', 'nope');
  assert.equal(badPhase.status, 2);
  assert.match(badPhase.stderr, /There is no phase called "nope"\. Choose from: discovery, onboarding, scaffolding, endgame\./);
  assert.doesNotMatch(badPhase.stderr, /\n\s+at /);
});

test('mistakes get a message and no stack trace', () => {
  const mistakes = [['check'], ['check', 'missing.json'], ['nope'], ['new'], ['new', join(folder, 'a.json')], ['cards', 'fun'],
    ['cards', '--phase', 'nope'], ['explain', 'nope'], ['explain'], ['play', 'examples/night-market.json', '--sessions', '0'], ['--nope'],
    ['new', join(folder, 'b.json'), '--title', 'x', '--starter', 'nope'], ['toString'], ['mcp', 'package.json'],
    ['test'], ['test', 'missing.json'], ['compare', 'examples/gem-rush.json'], ['compare', 'examples/gem-rush.json', 'nope.cap', '1'],
    ['compare', 'examples/lantern-keepers.json', 'ember.cap', 'many']];
  for (const args of mistakes) {
    const { status, stderr } = run(...args);
    assert.equal(status, 2, args.join(' '));
    assert.ok(stderr.trim(), args.join(' '));
    assert.doesNotMatch(stderr, /\n\s+at /, args.join(' '));
  }
});
