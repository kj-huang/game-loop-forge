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

/** The part of a design about a country, with nothing left open. */
const nation = (patch) => ({
  place: 'Halvora',
  goals: ['societal-safety', 'social-harmony'],
  variables: {
    'time-orientation': { score: 2, because: 'We asked.', so: 'Something is done on day one.' },
    'labor-force': { score: 5, because: 'The census.' },
  },
  precedent: { what: 'A drill.', alike: 'The risk.', differs: 'The language.' },
  groups: [{ who: 'People who work nights' }, { who: 'Newcomers' }],
  ...patch,
});

const makeNationwide = (design, patch) => {
  design.nation = nation(patch);
  design.rules.push({ id: 'voluntary', type: 'care', text: 'Taking part is voluntary. Losing {ember} costs nobody anything outside the game.' });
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
  'no-prompt': [(d) => { delete find(d.loops, 'village').prompt; }, 'village'],
  'prompt-without-ability': [(d) => {
    // Light that does not come back: after the first night there is none left to walk with.
    delete find(d.resources, 'light').resets;
  }, 'night'],
  'fixed-results': [(d) => {
    find(d.actions, 'walk').gains.ember = { amount: 1, per: 'home' };
    find(d.actions, 'listen').gains.voice = 1;
    d.actions.forEach((action) => { action.cards = ['home-base']; });
    d.journey = {};
  }, null],
  'nothing-kept': [(d) => {
    d.resources.filter((r) => r.id !== 'light').forEach((r) => { r.resets = true; });
  }, null],
  'habit-unexamined': [(d) => { d.rules = d.rules.filter((rule) => rule.type !== 'care'); }, null],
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
  'person-like-anyone': [(d) => { d.people = [{ id: 'ana', name: 'Ana', scenario: 'Plays on the train.', player: {} }]; }, 'ana'],
  'person-evidence': [(d) => { d.people = [{ id: 'ana', name: 'Ana', player: { skips: 0.1 }, basis: 'asked', because: ' ' }]; }, 'ana'],
  'nation-no-way-out': [(d) => { d.nation = nation(); /* its care rule is about something else */ }, null],
  'nation-goals': [(d) => { makeNationwide(d, { goals: ['social-harmony'] }); }, null],
  'nation-conditions': [(d) => { makeNationwide(d, { variables: {} }); }, null],
  'nation-evidence': [(d) => { makeNationwide(d); d.nation.variables['labor-force'].because = ' '; }, 'labor-force'],
  'nation-condition-open': [(d) => { makeNationwide(d); delete d.nation.variables['time-orientation'].so; }, 'time-orientation'],
  'nation-precedent': [(d) => { makeNationwide(d); delete d.nation.precedent; }, null],
  'nation-one-citizen': [(d) => { makeNationwide(d, { groups: [{ who: 'Everyone' }] }); }, null],
  'nation-slow-start': [(d) => { makeNationwide(d); find(d.actions, 'light-home').costs.voice = 6; }, null],
  'nation-penalty': [(d) => { makeNationwide(d); find(d.actions, 'walk').risk = { chance: 0.01, lose: { home: 1 } }; }, 'home'],
};

test('a complete nation has nothing to report', () => {
  const design = cleanDesign();
  makeNationwide(design);
  assert.deepEqual(checkDesign(design).findings, []);
});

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

test('points that can be taken away are asked about, and health is not', () => {
  const asks = (kind) => {
    const design = cleanDesign();
    makeNationwide(design);
    design.resources.push({ id: 'points', name: 'Citizen points', kind, start: 10 });
    find(design.actions, 'walk').risk = { chance: 0.01, lose: { points: 1 } };
    return idsOf(checkDesign(design)).includes('nation-penalty');
  };
  assert.deepEqual(['progress', 'spend', 'limit'].map(asks), [true, true, false]);
});

const quiet = {
  'a loop where one action feeds another feeds itself': ['open-loop', (d) => {
    d.resources.push({ id: 'round', name: 'Rounds', kind: 'spend', start: 6, cap: 6 });
    d.actions.push(
      { id: 'shoot', name: 'Shoot', does: 'Shoot.', costs: { round: 2 }, feedback: 'Bang.', choice: 'Now or later.' },
      { id: 'reload', name: 'Reload', does: 'Reload.', gains: { round: 6 }, feedback: 'Click.' },
    );
    d.loops.push({ id: 'duel', name: 'Duel', scale: 'moment', steps: ['shoot', 'reload?'], repeat: 10 });
  }],
  'a second way to win that comes later is not out of reach': ['goal-out-of-reach', (d) => {
    d.rules.push({ id: 'many-voices', type: 'win', text: 'Or find 500 {voice}.', when: { voice: 500 } });
  }],
  'a costume for money is not a currency without a use': ['no-sink', (d) => {
    addMoney(d, { skin: 1 });
    d.resources.push({ id: 'skin', name: 'Lantern skins', kind: 'spend' });
  }],
  'a supply that ends the game may run out': ['finite-supply', (d) => {
    d.resources.push({ id: 'match', name: 'Matches', kind: 'limit', start: 90 });
    find(d.actions, 'walk').costs.match = 1;
    d.rules.push({ id: 'dark', type: 'end', text: 'It ends when no {match} is left.', when: { match: { atMost: 0 } } });
  }],
  'a long loop may wait until the player can afford it': ['prompt-without-ability', (d) => {
    find(d.actions, 'light-home').costs.voice = 3;
  }],
  'a one-session game need not keep anything': ['nothing-kept', (d) => {
    d.resources.filter((r) => r.id !== 'light').forEach((r) => { r.resets = true; });
    d.lasts = 1;
  }],
  'a habit with a care rule has been looked at': ['habit-unexamined', () => {}],
  'a one-session game stops when it ends': ['no-stopping-point', (d) => {
    cases['no-stopping-point'][0](d);
    d.lasts = 1;
  }],
};
for (const [name, [id, change]] of Object.entries(quiet)) {
  test(name, () => {
    const design = cleanDesign();
    change(design);
    const result = checkDesign(design);
    assert.ok(result.play, JSON.stringify(result.findings));
    assert.ok(!idsOf(result).includes(id), JSON.stringify(result.findings.filter((f) => f.check === id).map((f) => f.message)));
  });
}

test('the habit measures are counted from the simulated plays', () => {
  const { habit } = checkDesign(cleanDesign());
  assert.deepEqual(habit.loops.map(({ id, opener, able }) => [id, opener, able]).at(0), ['night', 'walk', 1]);
  const village = habit.loops.find((loop) => loop.id === 'village');
  assert.ok(village.prompt && village.able > 0.2 && village.able < 0.8, JSON.stringify(village));
  assert.ok(habit.uncertain > 0.5 && habit.uncertain <= 1);
  assert.deepEqual(habit.kept, ['ember', 'voice', 'home']);
  assert.equal(habit.keptFrom, 1);
});

test('a first step with ? counts when the loop has no other', () => {
  const design = cleanDesign();
  find(design.loops, 'night').steps = ['listen?', 'steps'];
  assert.equal(checkDesign(design).habit.loops[0].opener, 'walk');
  find(design.loops, 'night').steps = ['listen?'];
  find(design.loops, 'village').steps.push('steps');
  assert.equal(checkDesign(design).habit.loops[0].opener, 'listen');
});

test('bought things that nothing uses are still pointed out', () => {
  const design = cleanDesign();
  addMoney(design, { gem: 1 });
  design.resources.push({ id: 'gem', name: 'Gems', kind: 'spend' });
  assert.ok(checkDesign(design).findings.some((finding) => finding.check === 'idle-resource' && finding.on === 'gem'));
});

test('a win that only a clock cuts off is still out of reach', () => {
  const design = cleanDesign();
  find(design.rules, 'all-lit').when.home = 500;
  design.rules.push({ id: 'dawn', type: 'end', text: 'It ends after the first {voice}.', when: { voice: 1 } });
  assert.ok(checkDesign(design).findings.some((finding) => finding.check === 'goal-out-of-reach' && finding.on === 'all-lit'));
});

test('money that multiplies progress buys progress', () => {
  const design = cleanDesign();
  addMoney(design, { boost: 1 });
  design.resources.push({ id: 'boost', name: 'Boosts', kind: 'progress', start: 1 });
  find(design.actions, 'light-home').gains.home = { amount: 1, per: 'boost' };
  const hit = checkDesign(design).findings.find((finding) => finding.check === 'paid-progress' && finding.on === 'home');
  assert.match(hit.message, /Euros → Boosts → /);
});

test('vague words are found in Chinese too', () => {
  const says = (text) => {
    const design = cleanDesign();
    find(design.rules, 'guide').text = text;
    return idsOf(checkDesign(design)).includes('vague-rule');
  };
  assert.ok(says('第二位玩家通常可以加入。'));
  assert.ok(!says('每回合有時間限制。'));
});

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
  const { findings } = checkDesign(design);
  assert.ok(findings.some((finding) => finding.check === 'impossible-action'));
  assert.match(findings.find((finding) => finding.check === 'unused-accept').message, /errors cannot be accepted/);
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

test('numbers in the wrong order are caught', () => {
  const places = [
    [(d) => { d.actions[0].gains.ember = [6, 1]; }, /gives 6 to 1 "ember"/],
    [(d) => { d.actions[0].gains.ember = { amount: [6, 1], chance: 0.5 }; }, /gives 6 to 1 "ember"/],
    [(d) => { d.players = { min: 4, max: 2 }; }, /players\.max is 2/],
  ];
  for (const [breakIt, message] of places) {
    const design = cleanDesign();
    breakIt(design);
    const { findings } = checkDesign(design);
    assert.equal(findings[0].check, 'bad-format');
    assert.match(findings[0].message, message);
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
