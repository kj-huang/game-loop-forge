import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archetypes, cards, checkDesign, drives, forge, libraryProblems, phases, starterFrom, writeReport } from '../src/index.js';
import { readJson } from './helpers.js';

const ids = drives.map((drive) => drive.id);

test('every starter with every pair of drives gives a design that works', () => {
  const wishes = [[], ...ids.map((id) => [id]), ...ids.flatMap((a) => ids.filter((b) => b !== a).map((b) => [a, b]))];
  assert.deepEqual(libraryProblems({ starters: archetypes }), []);
  for (const { id: starter } of archetypes) {
    for (const wanted of wishes) {
      const label = `${starter} with ${wanted.join(' and ') || 'no drives'}`;
      const design = forge({ title: 'Test', starter, drives: wanted });
      const { findings } = checkDesign(design, { trials: 20 });
      const broken = findings.filter((finding) => finding.level !== 'question');
      assert.deepEqual(broken.map((f) => f.message), [], label);
      assert.ok(!findings.some((f) => f.check === 'aim-missed'), `${label} misses its own aim`);
      assert.ok(phases.every(({ id }) => design.journey[id].cards.length));
    }
  }
});

test('a nationwide design asks about the country and starts out voluntary', () => {
  const named = forge({ title: 'Test', starter: 'explore-learn-open', nation: ' Halvora ' });
  assert.equal(named.nation.place, 'Halvora');
  assert.ok(named.rules.some((rule) => rule.id === 'voluntary' && rule.type === 'care'));
  const asked = checkDesign(named).findings.filter((finding) => finding.group === 'nation');
  assert.ok(asked.length >= 4 && asked.every((finding) => finding.level === 'question'));
  for (const nation of [undefined, '', ' ']) assert.equal(forge({ title: 'Test', starter: 'explore-learn-open', nation }).nation, undefined);
  assert.ok(forge({ title: 'Test', starter: 'join-see-shape' }).nation);
});

test('a nationwide design can become a starter without its country', () => {
  const starter = starterFrom('mine', readJson('examples/ready-together.json'));
  const next = forge({ title: 'Next', starter: 'mine' }, { starters: [starter] });
  assert.doesNotMatch(JSON.stringify(next), /Halvora/);
  assert.equal(next.rules.filter((rule) => rule.id === 'voluntary').length, 1);
  assert.deepEqual(next.nation.variables, {});
  assert.equal(next.tests, undefined);
});

test('three drives all show up', () => {
  const { reading } = checkDesign(forge({ title: 'Test', starter: 'draft-play-score', drives: ['meaning', 'ownership', 'avoidance'] }));
  for (const id of ['meaning', 'ownership', 'avoidance']) assert.ok(reading.levels[id] >= 3, id);
});

test('forging twice does not leak changes into the starters', () => {
  const first = forge({ title: 'One', starter: 'fight-loot-grow', drives: ['social'] });
  first.actions[0].name = 'Changed';
  const second = forge({ title: 'Two', starter: 'fight-loot-grow', drives: ['social'] });
  assert.notEqual(second.actions[0].name, 'Changed');
  assert.equal(second.rules.length, first.rules.length);
});

test('bad briefs are explained', () => {
  assert.throws(() => forge({ title: 'x', starter: 'nope' }), /no starter called "nope"/);
  assert.throws(() => forge({ title: 'x', starter: 'draft-play-score', drives: ['fun'] }), /no drive called "fun"/);
  assert.throws(() => forge({ title: 'x', starter: 'draft-play-score', drives: ['social', 'social'] }), /once/);
  assert.throws(() => forge({ title: 'x', starter: 'draft-play-score', drives: ids.slice(0, 4) }), /at most 3/);
});

test('every drive has a card for every phase', () => {
  for (const drive of drives) {
    for (const phase of phases) {
      assert.ok(cards.some((card) => card.drive === drive.id && card.phases.includes(phase.id)), `${drive.id} in ${phase.id}`);
    }
  }
});

test('cards only use known drives, phases and rule types', () => {
  // Only the built-in cards say which kind of pressure they use, so that field is checked here.
  const problems = libraryProblems({ cards: cards.map(({ pressure, ...card }) => card) })
    .map((text) => text.replace(/^cards\[(\d+)\]\.?\s*/, (_, i) => `card "${cards[i].id}": `));
  cards.forEach(({ id, drive, also = [], pressure }, i) => {
    if (also.includes(drive)) problems.push(`card "${id}": take "${drive}" out of "also", because it is already the drive`);
    if (![undefined, 'time', 'absence'].includes(pressure)) problems.push(`card "${id}": pressure should be "time" or "absence", or left out`);
    if (cards.findIndex((card) => card.id === id) !== i) problems.push(`two cards have the id "${id}"`);
  });
  assert.deepEqual(problems, [], `data/cards.json needs fixing:\n${problems.join('\n')}`);
});

test('the report names things instead of showing ids', () => {
  const design = forge({ title: 'A | B', starter: 'plant-wait-harvest', drives: ['ownership'] });
  design.actions[0].name = 'Pick "it"';
  const report = writeReport(design);
  assert.match(report, /^# A \| B\n/);
  assert.match(report, /a_harvest\["Pick #quot;it#quot;"\]/);
  assert.doesNotMatch(report, /\{[a-z-]+\}|undefined|NaN|\[object/);
});

test('the report shows rare odds and bold Chinese names the way they are meant', () => {
  const design = readJson('examples/lantern-keepers.json');
  design.resources.find(({ id }) => id === 'ember').name = '餘燼（可帶走）';
  design.actions.find(({ id }) => id === 'listen').gains.voice.chance = 0.004;
  design.actions.find(({ id }) => id === 'walk').risk.chance = 0.0003;
  const report = writeReport(design);
  assert.match(report, /\(0\.4% of the time\)/);
  assert.match(report, /0\.03% chance to lose/);
  assert.match(report, /<strong>餘燼（可帶走）<\/strong>/);
});

test('a report on a broken file lists what is wrong', () => {
  assert.match(writeReport({ format: 1 }), /cannot be read yet[\s\S]*missing "title"/);
});

test('the brief wins over the players of a starter', () => {
  const starter = { ...starterFrom('mine', readJson('examples/night-market.json')) };
  starter.design.players = { who: 'Families', min: 2, max: 4, minors: true };
  const make = (brief) => forge({ title: 'Test', starter: 'mine', ...brief }, { starters: [starter] }).players;
  assert.deepEqual(make({}), { who: 'Families', min: 2, max: 4, minors: true });
  assert.deepEqual(make({ who: 'Nurses', minors: false }), { who: 'Nurses', min: 2, max: 4, minors: false });
});

const ownCard = {
  id: 'house-dish', name: 'House dish', drive: 'ownership', phases: ['discovery'],
  what: 'Everyone names one thing.', ruleType: 'setup', rule: 'Before play, each player names one card.',
};

test('a card of your own is chosen first and travels inside the design', () => {
  const design = forge({ title: 'Test', starter: 'draft-play-score', drives: ['ownership'] }, { cards: [ownCard] });
  assert.deepEqual(design.journey.discovery.cards, ['house-dish']);
  assert.deepEqual(design.ownCards, [ownCard]);
  const { findings } = checkDesign(design);
  assert.deepEqual(findings.filter((finding) => finding.level !== 'question'), []);
  assert.ok(!findings.some((finding) => finding.on === 'card-house-dish'), 'your own rule text is not stock wording');
  assert.match(writeReport(design), /\*\*House dish:\*\* Everyone names one thing\./);
});

test('cards of your own that are not used stay out of the design', () => {
  const design = forge({ title: 'Test', starter: 'draft-play-score', drives: ['social'] }, { cards: [ownCard] });
  assert.equal(design.ownCards, undefined);
});

test('a card of your own can replace a built-in one', () => {
  const mine = { ...ownCard, id: 'story-hook', drive: 'meaning', name: 'My hook' };
  const design = forge({ title: 'Test', starter: 'draft-play-score', drives: ['meaning'] }, { cards: [mine] });
  assert.match(writeReport(design), /\*\*My hook:\*\*/);
});

for (const name of ['night-market', 'lantern-keepers', 'slow-reader']) {
  test(`${name} works as a starter for another design`, () => {
    const starter = starterFrom('mine', readJson(`examples/${name}.json`));
    for (const id of ids) {
      const design = forge({ title: 'Next', starter: 'mine', drives: [id] }, { starters: [starter] });
      const broken = checkDesign(design, { trials: 20 }).findings.filter((finding) => finding.level !== 'question');
      assert.deepEqual(broken.map((finding) => finding.message), [], id);
    }
  });
}

test('a design made from your own starter can become a starter again', () => {
  const first = forge({ title: 'One', starter: 'draft-play-score', drives: ['ownership'] }, { cards: [ownCard] });
  const second = forge({ title: 'Two', starter: 'one', drives: ['ownership'] }, { starters: [starterFrom('one', first)] });
  assert.deepEqual(second.ownCards, [ownCard]);
  assert.deepEqual(checkDesign(second).findings.filter((finding) => finding.level !== 'question'), []);
});

test('mistakes in your own cards and starters are explained', () => {
  assert.deepEqual(libraryProblems({ cards: [ownCard] }), []);
  assert.match(libraryProblems({ cards: [{ ...ownCard, drive: 'fun' }] })[0], /cards\[0\]\.drive .*one of meaning/);
  assert.match(libraryProblems({ cards: [{ ...ownCard, rule: 'Spend {coin}.' }] })[0], /cards\[0\]\.rule .*Do not use \{id\}/);
  assert.throws(() => forge({ title: 'x', starter: 'y' }, { starters: [{ id: 'y' }] }), /starters\[0\]/);
});
