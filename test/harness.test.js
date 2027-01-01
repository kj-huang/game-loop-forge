import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { checkDesign, compareValues, findFileProblems, playPeople, runTests, suggestPeople, suggestTests, writeReport } from '../src/index.js';
import { describePeople, describePerson, describeResult, describeTrust } from '../src/describe.js';
import { MEASURES } from '../src/harness.js';
import { changeDesign } from '../src/model.js';
import { simulate } from '../src/simulate.js';
import { cleanDesign, find, readJson } from './helpers.js';

const examples = readdirSync(new URL('../examples/', import.meta.url)).filter((name) => name.endsWith('.json'));

/** Work earns a coin, and five coins buy a hat. The third hat ends it. */
const shop = (parts) => ({
  format: 1, title: 'Shop', kind: 'game', pitch: 'x',
  resources: [
    { id: 'energy', name: 'Energy', kind: 'limit', start: 3, resets: true },
    { id: 'coin', name: 'Coins', kind: 'spend' },
    { id: 'hat', name: 'Hats', kind: 'progress' },
  ],
  actions: [
    { id: 'work', name: 'Work', does: 'x', costs: { energy: 1 }, gains: { coin: 1 } },
    { id: 'buy', name: 'Buy', does: 'x', costs: { coin: 5 }, gains: { hat: 1 } },
  ],
  loops: [{ id: 'day', name: 'Day', scale: 'session', steps: ['shift', 'buy?'] }, { id: 'shift', name: 'Shift', scale: 'moment', steps: ['work'], repeat: 3 }],
  rules: [{ id: 'dressed', type: 'win', text: 'x', when: { hat: 3 } }],
  ...parts,
});
const only = (expect, more) => runTests(shop({ tests: [{ id: 't', name: 'T', expect: [expect], ...more }] }))[0];

for (const name of examples) {
  test(`the tests in examples/${name} hold, with room to spare`, () => {
    for (const { name: title, passed, results } of runTests(readJson(`examples/${name}`))) {
      assert.ok(passed, `${title}: ${JSON.stringify(results.filter((result) => !result.passed))}`);
      assert.ok(!results.some((result) => result.close), `${title} is a close call`);
    }
  });
}

test('every measure is read from the right place', () => {
  // Three coins a day: hats on days 2, 4 and 5.
  assert.equal(only({ of: 'buy', first: [2, 2] }).passed, true);
  assert.equal(only({ of: 'dressed', first: [5, 5], share: [1, 1] }).passed, true);
  assert.equal(only({ of: 'work', perSession: [3, 3] }).passed, true);
  assert.equal(only({ of: 'coin', amount: [3, 3], at: 1 }).passed, true);
  assert.equal(only({ of: 'coin', amount: [0, 0] }, { sessions: 5 }).passed, true);
  assert.equal(only({ of: 'hat', amount: [2, 2], at: 4 }).passed, true);
  for (const what of MEASURES) assert.equal(only({ of: what === 'amount' ? 'coin' : 'work', [what]: [99, 100] }).passed, false, what);
});

test('something that never happens fails a test about when, and can be wanted', () => {
  const never = only({ of: 'dressed', first: [1, 30] }, { player: { avoids: ['buy'] } });
  assert.equal(never.passed, false);
  assert.equal(never.results[0].value, null);
  assert.equal(only({ of: 'dressed', share: [0, 0] }, { player: { avoids: ['buy'] } }).passed, true);
});

test('running out of things to do fails a test unless it says otherwise', () => {
  const tests = (stuck) => [{ id: 't', name: 'T', change: { 'energy.resets': null }, ...(stuck !== undefined && { stuck }) }];
  assert.equal(runTests(shop({ tests: tests() }))[0].passed, false);
  assert.equal(runTests(shop({ tests: tests(1) }))[0].passed, true);
});

test('a result that depends on luck is a close call', () => {
  const flip = shop({
    resources: [{ id: 'coin', name: 'Coins', kind: 'progress' }],
    actions: [{ id: 'flip', name: 'Flip', does: 'x', gains: { coin: { amount: 1, chance: 0.5 } } }],
    loops: [{ id: 'l', name: 'L', scale: 'session', steps: ['flip'] }],
    rules: [{ id: 'heads', type: 'end', text: 'x', when: { coin: 1 } }],
    tests: [{ id: 't', name: 'T', sessions: 1, expect: [{ of: 'heads', share: [0.5, 1] }] }],
  });
  assert.equal(runTests(flip)[0].results[0].close, true);
  assert.deepEqual(runTests(flip), runTests(flip));
});

test('players differ in the ways a test can say', () => {
  const play = (player) => simulate(shop(), { player, sessions: 10 });
  assert.equal(play({ stopsAfter: 2 }).actions.work.perSession, 2);
  assert.equal(play({ avoids: ['buy'] }).actions.buy.reached, 0);
  assert.equal(play({ skips: 1 }).actions.buy.reached, 0, 'optional steps are skipped');
  assert.equal(play({ skips: 1 }).actions.work.perSession, 3, 'required steps are not');
  assert.equal(play({ skips: 1 }).stuck, null, 'choosing not to is not the same as being stuck');

  const paid = shop();
  paid.resources.push({ id: 'euro', name: 'Euros', kind: 'money' });
  paid.actions.push({ id: 'pay', name: 'Pay', does: 'x', costs: { euro: 1 }, gains: { coin: 5 } });
  find(paid.loops, 'day').steps.unshift('pay?');
  assert.equal(simulate(paid).actions.pay.reached, 0, 'nobody pays unless a test says so');
  assert.equal(simulate(paid, { player: { pays: 2 }, sessions: 10 }).flow.euro.spent * 10 > 0, true);
  assert.ok(simulate(paid, { player: { pays: 2 } }).endings.dressed.session < simulate(paid).endings.dressed.session);
});

test('skipping a step costs that step and nothing else', () => {
  const walk = { id: 'walk', name: 'Walk', does: 'x' };
  const often = (loops, player, more) => simulate({ resources: [], rules: [], actions: [walk, { ...walk, id: 'stretch' }], loops, ...more }, { player, sessions: 20 });
  const day = (steps, repeat, id = 'day', scale = 'session') => ({ id, name: id, scale, steps, ...(repeat && { repeat }) });

  const { perSession } = often([day(['walk?'], 10)], { skips: 0.2 }).actions.walk;
  assert.ok(Math.abs(perSession - 8) < 0.2, `eight of ten walks, not ${perSession}`);

  const nested = often([day(['morning', 'walk']), day(['stretch?'], 1, 'morning', 'moment')], { skips: 1 });
  assert.equal(nested.actions.walk.perSession, 1, 'a required step after a skipped one still happens');

  const optionalLoop = often([day(['shift?']), day(['walk'], 3, 'shift', 'moment')], { skips: 1 });
  assert.equal(optionalLoop.stuck, null, 'skipping a whole loop is a choice too');

  const energy = { id: 'energy', name: 'Energy', kind: 'limit', start: 10, resets: true };
  const tiring = { ...walk, costs: { energy: 1 } };
  const lazy = often([day(['walk?'], 1000), day(['stretch'], 1, 'season', 'long')], { skips: 1 }, { resources: [energy], actions: [tiring, { ...walk, id: 'stretch' }] });
  assert.equal(lazy.actions.stretch.perSession, 1, 'the long loop goes on, however much was skipped');

  const endless = often([day(['tries', 'walk']), day(['stretch?'], 1000, 'tries', 'moment'), day(['tries', 'walk'], 3, 'season', 'long')], { skips: 1 });
  assert.equal(endless.actions.walk.perSession, 4, 'a required step follows, even after thousands of skips');

  const poor = (skips) => often([day(['party?']), day(['walk', 'stretch'], 1, 'party', 'moment')], { skips }, {
    resources: [{ ...energy, start: 3, resets: false }], actions: [tiring, { ...walk, id: 'stretch' }],
  });
  assert.equal(poor(0).stuck.share, 1);
  assert.ok(poor(0.1).stuck.share > 0.95, 'a loop that cannot start is nothing to turn down');

  const deep = often([day(['b'], 1000, 'a'), day(['c'], 1000, 'b', 'moment'), day(['walk?'], 1000, 'c', 'moment')], { skips: 1 });
  assert.equal(deep.cutShort, true, 'a typo cannot hang the page');
});

test('the end of a play is when it is over, also for those who finish early', () => {
  const lucky = shop({
    resources: [{ id: 'hat', name: 'Hats', kind: 'progress' }],
    actions: [{ id: 'find', name: 'Find', does: 'x', gains: { hat: { amount: 10, chance: 0.25 } } }],
    loops: [{ id: 'day', name: 'Day', scale: 'session', steps: ['find'] }],
    rules: [{ id: 'dressed', type: 'win', text: 'x', when: { hat: 10 } }],
    tests: [{ id: 't', name: 'T', expect: [{ of: 'hat', amount: [10, 10] }] }],
  });
  assert.equal(runTests(lucky)[0].passed, true);
});

test('"first" is about all players, not only those it happens to', () => {
  const rare = shop({
    actions: [{ id: 'spark', name: 'Spark', does: 'x', gains: { coin: { amount: 1, chance: 0.02 } } }, { id: 'light', name: 'Light', does: 'x', costs: { coin: 1 } }],
    loops: [{ id: 'day', name: 'Day', scale: 'session', steps: ['spark', 'light?'] }],
    rules: [],
    tests: [{ id: 't', name: 'T', sessions: 10, expect: [{ of: 'light', first: [1, 10] }] }],
  });
  const [{ passed, results }] = runTests(rare);
  assert.equal(passed, false);
  assert.match(describeResult(rare, results[0]), /does not come up in most plays/);
});

test('a failing line never shows a number that looks fine', () => {
  const line = (measure, value, wanted) => describeResult(shop(), { of: 'work', measure, value, wanted });
  assert.match(line('perSession', 0.99958, [1, 50]), /comes up 0\.9996 times/);
  assert.match(line('perSession', 3.033, [0, 3]), /comes up 3\.03 times/);
  assert.match(line('perSession', 3.033, [0, 4]), /comes up 3 times/);
  assert.match(line('share', 0.8996, [0.9, 1]), /in 89\.96% of plays, wanted 90% to 100%/);
  assert.match(line('share', 0.297, [0, 1]), /in 29\.7% of plays/);
});

test('what a player pays is a total', () => {
  const paid = shop();
  paid.resources.push({ id: 'euro', name: 'Euros', kind: 'money', resets: true });
  paid.actions.push({ id: 'pay', name: 'Pay', does: 'x', costs: { euro: 1 } });
  find(paid.loops, 'day').steps.push('pay?');
  paid.rules = [];
  const { flow, sessions } = simulate(paid, { player: { pays: 5 } });
  assert.equal(Math.round(flow.euro.spent * sessions), 5);
});

test('a change touches a copy, and a wrong one is explained', () => {
  const design = cleanDesign();
  const before = structuredClone(design);
  const changed = changeDesign(design, { 'ember.cap': 40, 'walk.gains.ember': [0, 3], 'light.cap': null });
  assert.deepEqual(design, before);
  assert.equal(find(changed.resources, 'ember').cap, 40);
  assert.deepEqual(find(changed.actions, 'walk').gains.ember, [0, 3]);
  assert.ok(!('cap' in find(changed.resources, 'light')));
  assert.doesNotThrow(() => changeDesign(design, { 'voice.cap': null }), 'comparing with no cap makes sense when there is none');
  for (const field of ['ember.capp', 'walk.gains.embers']) assert.throws(() => changeDesign(design, { [field]: null }), /cannot be taken away/);
  assert.throws(() => changeDesign(design, { 'ember.id': 'other' }), /would change an id/);
  for (const field of ['nope.cap', 'ember', '__proto__.x', 'ember.__proto__.x']) {
    assert.throws(() => changeDesign(design, { [field]: 1 }), Error, field);
  }
  assert.equal({}.x, undefined);
  assert.match(findFileProblems(changeDesign(design, { 'ember.constructor.prototype': 1 }))[0].message, /unknown field "constructor"/);
});

test('comparing values shows what a number does', () => {
  const runs = compareValues(cleanDesign(), 'ember.cap', [40, 80, 'many']);
  assert.equal(runs[0].play.endings['all-lit'], undefined);
  assert.ok(runs[1].play.endings['all-lit'].share > 0.9);
  assert.match(runs[2].problem, /should be a number/);
});

test('mistakes in tests are errors that say where', () => {
  const broken = {
    'something of "nope"': { expect: [{ of: 'nope', share: [0, 1] }] },
    'A resource has "amount"': { expect: [{ of: 'ember', share: [0, 1] }] },
    'win, lose or end rule': { expect: [{ of: 'goodnight', share: [0, 0] }] },
    'nope.cap': { change: { 'nope.cap': 1 } },
    'smaller number first': { expect: [{ of: 'walk', share: [1, 0] }] },
    'only 5 are played': { sessions: 5, expect: [{ of: 'ember', amount: [0, 1], at: 9 }] },
  };
  for (const [says, parts] of Object.entries(broken)) {
    const { findings } = checkDesign({ ...cleanDesign(), tests: [{ id: 't', name: 'T', ...parts }] });
    assert.ok(findings.length && findings.every((finding) => finding.level === 'error'), says);
    assert.match(findings.map((finding) => finding.message).join(' '), new RegExp(says), says);
  }
  const twice = [{ id: 't', name: 'T' }, { id: 't', name: 'T' }];
  assert.equal(findFileProblems({ ...cleanDesign(), tests: twice }).length, 1);
});

test('suggested tests describe the design as it is', () => {
  for (const name of examples) {
    const { tests, ...design } = readJson(`examples/${name}`);
    design.nation?.groups.forEach((group) => { delete group.test; });
    const suggested = suggestTests(design);
    assert.ok(suggested.every((item) => item.expect.length), `${name} gets something to expect`);
    const withTests = { ...design, tests: suggested };
    assert.deepEqual(findFileProblems(withTests), [], name);
    assert.deepEqual(runTests(withTests).filter((item) => !item.passed).map((item) => item.id), [], name);
  }
});

test('a group can only point at a test that exists', () => {
  const design = readJson('examples/ready-together.json');
  design.tests.pop();
  assert.match(findFileProblems(design)[0].message, /"Families with small children" names the test "misses-often"/);
});

test('every person is played with their own habits and their own rules', () => {
  const design = shop({ people: [
    { id: 'tired', name: 'Tired', player: { stopsAfter: 1 } },
    { id: 'child', name: 'Child', change: { 'dressed.when': { hat: 1 } }, basis: 'asked', because: 'Two of them.' },
    { id: 'drifter', name: 'Drifter', change: { 'dressed.when': null } },
  ] });
  const before = structuredClone(design);
  assert.deepEqual(findFileProblems(design), []);
  const played = playPeople(design);
  assert.deepEqual(design, before);
  assert.deepEqual(played.map(({ id, basis }) => [id, basis]), [[null, null], ['tired', 'guess'], ['child', 'asked'], ['drifter', 'guess']]);
  // Three coins a day buy the third hat on day 5. One coin a day never leaves time to buy anything.
  assert.deepEqual(describePeople(design, played), [
    ['Who', 'win "dressed"', 'Nothing left to do', 'The numbers are'],
    ['The loops as written', '100%, session 5', '0%', '–'],
    ['Tired', 'never', '0%', 'a guess'],
    ['Child', '100%, session 2', '0%', 'what people said'],
    ['Drifter', '–', '0%', 'a guess'],
  ]);
  assert.match(describeTrust(played), /^2 of these 3 people are guesses\./);
  assert.doesNotMatch(describeTrust(played.slice(0, 1)), /guess/);
  assert.match(writeReport(design), /## Different people[\s\S]*\*\*Child\*\*[^\n]*How we know: Two of them\.[\s\S]*\| Tired \| never \|/);
});

test('without an ending, the table of people shows what piles up', () => {
  const design = shop({ rules: [], people: [{ id: 'tired', name: 'Tired', player: { stopsAfter: 1 } }] });
  const [head, asWritten, tired] = describePeople(design, playPeople(design, { sessions: 5 }));
  assert.equal(head[1], 'Hats at the end');
  assert.deepEqual([asWritten[1], tired[1]], ['3', '0']);
});

test('a test can play as someone, and what it says itself comes on top', () => {
  const people = [{ id: 'child', name: 'Child', player: { avoids: ['buy'] }, change: { 'dressed.when': { hat: 1 } } }];
  const dressed = (more) => only({ of: 'dressed', share: [1, 1], first: [2, 2] }, more);
  const play = (more) => runTests(shop({ people, tests: [{ id: 't', name: 'T', as: 'child', expect: [{ of: 'dressed', share: [0, 1] }], ...more }] }))[0].results[0].value;
  assert.equal(dressed().passed, false, 'three hats take longer');
  assert.equal(play(), 0, 'the child buys nothing');
  assert.equal(play({ player: { avoids: [] } }), 1, 'the test has the last word about habits');
  assert.equal(play({ player: { avoids: [] }, change: { 'dressed.when': { hat: 99 } } }), 0, 'and about numbers');
  assert.equal(play({ as: undefined, player: {} }), 1);
});

test('mistakes in people are errors that say where', () => {
  const ana = { id: 'ana', name: 'Ana' };
  const broken = {
    'more than one person called "ana"': { people: [ana, ana] },
    'The person "ana" avoids "nope"': { people: [{ ...ana, player: { avoids: ['nope'] } }] },
    'The person "ana" cannot make its change': { people: [{ ...ana, change: { 'nope.cap': 1 } }] },
    'The person "ana" changes the design in a way that does not work': { people: [{ ...ana, change: { 'night.steps': ['nope'] } }] },
    'plays as "bob", and "people" has nobody': { people: [ana], tests: [{ id: 't', name: 'T', as: 'bob' }] },
    'people\\[0\\]\\.basis should be one of guess, asked, measured': { people: [{ ...ana, basis: 'sure' }] },
  };
  for (const [says, parts] of Object.entries(broken)) {
    const messages = findFileProblems({ ...cleanDesign(), ...parts }).map(({ message }) => message);
    assert.equal(messages.length, 1, says);
    assert.match(messages[0], new RegExp(says));
  }
});

test('a question about a person can be accepted by naming them', () => {
  const people = [{ id: 'ana', name: 'Ana' }, { id: 'ben', name: 'Ben', change: { 'ember.cap': 60 } }];
  const { findings, accepted } = checkDesign({ ...cleanDesign(), people, accept: [{ check: 'person-like-anyone', on: 'ana', because: 'She is the yardstick.' }] });
  assert.deepEqual(findings, []);
  assert.equal(accepted.length, 1);
});

test('suggested people fit any design, and are marked as guesses', () => {
  for (const name of examples) {
    const { tests, people, nation, ...design } = readJson(`examples/${name}`);
    const suggested = suggestPeople(design);
    assert.ok(suggested.length && suggested.every(({ basis }) => basis === 'guess'), name);
    assert.ok(suggested.every((person) => describePerson(design, person).length), name);
    assert.deepEqual(findFileProblems({ ...design, people: suggested }), [], name);
    const withTests = { ...design, people: suggested, tests: suggestTests({ ...design, people: suggested }) };
    assert.deepEqual(withTests.tests.map((item) => item.as), [undefined, ...suggested.map(({ id }) => id)]);
    assert.deepEqual(findFileProblems(withTests), [], name);
  }
});
