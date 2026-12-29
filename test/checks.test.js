import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkDesign } from '../src/check.js';
import { checks } from '../src/checks.js';
import { PITCH_TO_WRITE } from '../src/data.js';
import { cleanDesign, find } from './helpers.js';

const idsOf = (result) => result.findings.map((finding) => finding.check);
const addMoney = (design, gives) => {
  design.resources.push({ id: 'euro', name: 'Euros', kind: 'money' });
  design.actions.push({ id: 'buy', name: 'Buy', does: 'Pay.', costs: { euro: 1 }, gains: gives, feedback: 'Kerching.' });
  find(design.loops, 'night').steps.push('buy?');
};

/** For each check: how to break a clean design, and the id the finding should name. */
const cases = {
  'impossible-action': [(d) => { find(d.actions, 'light-home').costs.ember = 500; }, 'light-home'],
  'open-loop': [(d) => {
    d.actions.push({ id: 'wave', name: 'Wave', does: 'Wave.', choice: 'Left or right.', feedback: 'They wave back.' });
    d.loops.push({ id: 'waving', name: 'Waving', scale: 'moment', steps: ['wave'] });
  }, 'waving'],
  'loose-action': [(d) => { d.loops = d.loops.filter((loop) => loop.id !== 'village'); }, 'light-home'],
  'island-loop': [(d) => {
    d.resources.push({ id: 'shell', name: 'Shells', kind: 'spend', start: 1 });
    d.actions.push({ id: 'trade', name: 'Trade', does: 'Trade.', costs: { shell: 1 }, gains: { shell: 1 }, choice: 'This or that.', feedback: 'Click.' });
    d.loops.push({ id: 'trading', name: 'Trading', scale: 'moment', steps: ['trade'] });
  }, 'trading'],
  'no-decision': [(d) => { delete find(d.actions, 'walk').choice; }, 'steps'],
  'silent-action': [(d) => { delete find(d.actions, 'walk').feedback; }, 'walk'],
  'missing-scale': [(d) => { find(d.loops, 'village').scale = 'session'; }, null],
  'no-sink': [(d) => {
    d.resources.push({ id: 'moss', name: 'Moss', kind: 'spend' });
    find(d.actions, 'walk').gains.moss = 1;
  }, 'moss'],
  'idle-resource': [(d) => { d.resources.push({ id: 'mood', name: 'Mood', kind: 'progress' }); }, 'mood'],
  'finite-supply': [(d) => {
    d.resources.push({ id: 'match', name: 'Matches', kind: 'limit', start: 3 });
    find(d.actions, 'light-home').costs.match = 1;
  }, 'match'],
  'pile-up': [(d) => {
    find(d.resources, 'ember').cap = 9999;
    find(d.actions, 'walk').gains.ember = 50;
  }, 'ember'],
  snowball: [(d) => {
    d.resources.push({ id: 'spark', name: 'Sparks', kind: 'progress', start: 1 });
    d.lasts = 12;
    find(d.actions, 'listen').gains.spark = { amount: 1, per: 'spark' };
  }, 'spark'],
  'out-of-reach': [(d) => { find(d.actions, 'listen').gains.voice.chance = 0.0001; }, 'light-home'],
  stuck: [(d) => {
    const light = find(d.resources, 'light');
    delete light.resets;
    find(d.loops, 'village').steps = ['light-home'];
  }, null],
  'endless-session': [(d) => {
    delete find(d.actions, 'walk').costs;
    find(d.loops, 'steps').repeat = 1000;
    find(d.loops, 'night').repeat = 10;
  }, null],
  'no-goal': [(d) => { d.rules = d.rules.filter((rule) => rule.type !== 'win'); }, null],
  'goal-out-of-reach': [(d) => { find(d.rules, 'all-lit').when.home = 500; }, 'all-lit'],
  'no-setup': [(d) => { d.rules = d.rules.filter((rule) => rule.type !== 'setup'); }, null],
  'stock-wording': [(d) => { d.pitch = PITCH_TO_WRITE; }, null],
  'vague-rule': [(d) => { find(d.rules, 'guide').text = 'A second player can usually join.'; }, 'guide'],
  'empty-phase': [(d) => { delete d.journey.endgame; }, 'endgame'],
  'aim-missed': [(d) => { d.drives.social = 9; }, 'social'],
  'one-note': [(d) => {
    d.actions.forEach((action) => { action.cards = ['story-hook', 'pick-a-side', 'leave-a-mark', 'shared-total']; });
  }, 'meaning'],
  'pressure-heavy': [(d) => {
    d.actions.forEach((action) => { action.cards = ['random-reward', 'rare-find']; });
    d.journey = {};
  }, null],
  'no-urgency': [(d) => {
    find(d.resources, 'light').kind = 'spend';
    delete find(d.actions, 'walk').risk;
    find(d.actions, 'walk').gains.ember = 1;
    find(d.actions, 'listen').gains.voice = 1;
    d.actions.forEach((action) => { action.cards = ['home-base']; });
    d.journey = {};
  }, null],
  'reward-heavy': [(d) => {
    d.actions.forEach((action) => { action.cards = ['starter-gift', 'first-win']; });
    d.journey = {};
  }, null],
  'paid-chance': [(d) => { addMoney(d, { ember: 5 }); find(d.actions, 'listen').costs.ember = 1; }, 'listen'],
  'paid-progress': [(d) => { addMoney(d, { home: 1 }); }, 'home'],
  'paid-relief': [(d) => { addMoney(d, { light: 5 }); }, 'light'],
  'no-spending-limit': [(d) => { addMoney(d, { ember: 5 }); }, 'euro'],
  'punishes-absence': [(d) => {
    find(d.actions, 'walk').cards.push('streak');
    d.rules = d.rules.filter((rule) => rule.type !== 'care');
  }, null],
  'no-stopping-point': [(d) => {
    find(d.resources, 'light').kind = 'spend';
    d.rules = d.rules.filter((rule) => rule.type !== 'care');
  }, null],
};

test('the clean design has nothing to report', () => {
  assert.deepEqual(checkDesign(cleanDesign()).findings, []);
});

test('every check has a case here', () => {
  assert.deepEqual(checks.map((check) => check.id).sort(), Object.keys(cases).sort());
});

for (const [id, [breakIt, on]] of Object.entries(cases)) {
  test(`${id} fires when it should`, () => {
    const design = cleanDesign();
    breakIt(design);
    const { findings } = checkDesign(design);
    const hit = findings.find((finding) => finding.check === id && finding.on === on);
    assert.ok(hit, `expected ${id} on ${on}, got ${JSON.stringify(findings.map((f) => [f.check, f.on, f.message]))}`);
    assert.doesNotMatch(hit.message, /undefined|NaN|\[object/);
  });
}

test('spending limits are satisfied by a care rule that names the money', () => {
  const design = cleanDesign();
  addMoney(design, { ember: 5 });
  design.rules.push({ id: 'cap', type: 'care', text: 'Nobody can spend more than 20 {euro} a month.' });
  assert.ok(!idsOf(checkDesign(design)).includes('no-spending-limit'));
});

test('an accepted check moves out of the findings and keeps its reason', () => {
  const design = cleanDesign();
  delete design.actions[0].feedback;
  design.accept = [{ check: 'silent-action', on: 'walk', because: 'The silence is the point.' }];
  const { findings, accepted } = checkDesign(design);
  assert.deepEqual(findings, []);
  assert.equal(accepted[0].because, 'The silence is the point.');
});

test('accepting a check for one id leaves the others alone', () => {
  const design = cleanDesign();
  delete design.actions[0].feedback;
  delete design.actions[1].feedback;
  design.accept = [{ check: 'silent-action', on: 'walk', because: 'On purpose.' }];
  assert.deepEqual(checkDesign(design).findings.map((f) => [f.check, f.on]), [['silent-action', 'listen']]);
});

test('errors cannot be accepted', () => {
  const design = cleanDesign();
  cases['impossible-action'][0](design);
  design.accept = [{ check: 'impossible-action', because: 'I like it.' }];
  assert.ok(idsOf(checkDesign(design)).includes('impossible-action'));
});

test('an accepted check that no longer applies is pointed out', () => {
  const design = cleanDesign();
  design.accept = [{ check: 'no-goal', because: 'It is a sandbox.' }];
  assert.deepEqual(idsOf(checkDesign(design)), ['unused-accept']);
});

test('broken files are explained and stop the other checks', () => {
  const broken = {
    'bad-format': (d) => { d.actions[0].costs.light = 'one'; },
    'duplicate-id': (d) => { d.rules[1].id = 'walk'; },
    'unknown-id': (d) => { d.rules[1].text = 'Spend {gold}.'; },
    'loop-in-itself': (d) => { d.loops[0].steps.push('night'); },
  };
  for (const [id, breakIt] of Object.entries(broken)) {
    const design = cleanDesign();
    breakIt(design);
    const result = checkDesign(design);
    assert.ok(result.findings.length && result.findings.every((f) => f.check === id && f.level === 'error'), `${id}: ${JSON.stringify(idsOf(result))}`);
    assert.equal(result.play, null);
  }
});

test('unknown ids are caught wherever an id can appear', () => {
  const places = [
    (d) => { d.actions[0].needs = { nope: 1 }; },
    (d) => { d.actions[0].gains = { nope: 1 }; },
    (d) => { d.actions[0].gains = { ember: { amount: 1, per: 'nope' } }; },
    (d) => { d.actions[0].risk = { chance: 1, lose: { nope: 1 } }; },
    (d) => { d.actions[0].cards = ['nope']; },
    (d) => { d.loops[0].steps = ['nope?']; },
    (d) => { d.rules[0].when = { nope: 1 }; },
    (d) => { d.rules[0].from = 'nope'; },
    (d) => { d.journey.endgame.cards = ['nope']; },
    (d) => { d.accept = [{ check: 'nope', because: 'x' }]; },
    (d) => { d.accept = [{ check: 'no-goal', on: 'nope', because: 'x' }]; },
  ];
  for (const breakIt of places) {
    const design = cleanDesign();
    breakIt(design);
    const { findings } = checkDesign(design);
    assert.deepEqual([...new Set(findings.map((f) => f.check))], ['unknown-id'], breakIt.toString());
  }
});

test('ids that are also object property names are safe', () => {
  const text = JSON.stringify(cleanDesign()).replaceAll('"ember"', '"constructor"').replaceAll('{ember}', '{constructor}');
  assert.deepEqual(checkDesign(JSON.parse(text)).findings, []);
});

test('things that are not designs get an explanation', () => {
  for (const value of [null, 42, 'x', [], {}]) {
    assert.ok(checkDesign(value).findings.length, JSON.stringify(value));
  }
});
