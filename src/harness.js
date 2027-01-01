// The simulation harness: plays a design as different players, under what-if
// changes, and compares what happens with what the designer wants.

import { findFileProblems } from './check.js';
import { changeDesign, endingsOf, parseStep } from './model.js';
import { simulate } from './simulate.js';

/** Every test is played with each of these seeds. When they disagree, the result is a close call. */
const SEEDS = [1, 2, 3, 4, 5];
const PLAYS_PER_SEED = 200;
const EPSILON = 1e-9;

export const MEASURES = ['share', 'first', 'perSession', 'amount'];

/** What one simulation says about one thing. Null means it does not happen in most plays, or too few plays were still going. */
function measure(play, { of, at }, what) {
  if (what === 'amount') {
    return at ? play.resources[of][at - 1]?.mid ?? null : play.atEnd[of];
  }
  const action = play.actions[of];
  const ending = play.endings[of];
  if (what === 'share') return action?.reached ?? ending?.share ?? 0;
  if (what === 'first') return (action ?? ending)?.halfBy ?? null;
  return (action ?? ending)?.perSession ?? 0;
}

function judge(values, [low, high]) {
  const fits = (value) => value !== null && value >= low - EPSILON && value <= high + EPSILON;
  const middle = values.map((value) => value ?? Infinity).sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const value = middle === Infinity ? null : middle;
  const passed = fits(value);
  return { value, passed, close: values.some((other) => fits(other) !== passed) };
}

/** The design and the player as one person meets them. What a test says itself comes on top of the person. */
function playAs(design, { as, player, change = {} }) {
  const person = design.people?.find(({ id }) => id === as);
  return { design: changeDesign(changeDesign(design, person?.change ?? {}), change), player: { ...person?.player, ...player } };
}

function runTest(design, { id, name, as, player, change, sessions, stuck = 0, expect = [] }, seeds = SEEDS) {
  const who = playAs(design, { as, player, change });
  const plays = seeds.map((seed) => simulate(who.design, { sessions, player: who.player, seed, trials: PLAYS_PER_SEED }));
  const results = expect.flatMap((wish) => MEASURES.filter((what) => wish[what]).map((what) => ({
    of: wish.of, measure: what, ...(wish.at && { at: wish.at }), wanted: wish[what],
    ...judge(plays.map((play) => measure(play, wish, what)), wish[what]),
  })));
  const nothingLeft = [0, stuck];
  results.push({ of: null, measure: 'stuck', wanted: nothingLeft, ...judge(plays.map((play) => play.stuck?.share ?? 0), nothingLeft) });
  return { id, name, passed: results.every((result) => result.passed), results };
}

/**
 * Runs the tests in a design. The same file always gives the same results.
 * @param {object} design a design without file problems
 * @returns {{ id: string, name: string, passed: boolean, results: { of: string | null, measure: string, at?: number, wanted: [number, number], value: number | null, passed: boolean, close: boolean }[] }[]}
 */
export const runTests = (design) => (design.tests ?? []).map((test) => runTest(design, test));

/**
 * Plays the design for each value of one field, to see what that number does. The tests are
 * played with one seed here, so with many values the count is a quick look and not a verdict.
 * @param {string} field an id and a field, such as "coin.cap" or "walk.gains.coin"
 */
export function compareValues(design, field, values, { sessions } = {}) {
  return values.map((value) => {
    const changed = changeDesign(design, { [field]: value });
    const [problem] = findFileProblems(changed);
    if (problem) return { value, problem: problem.message };
    const tests = (changed.tests ?? []).map((test) => runTest(changed, test, SEEDS.slice(0, 1)));
    return { value, play: simulate(changed, { sessions }), tests: { passed: tests.filter((test) => test.passed).length, of: tests.length } };
  });
}

/**
 * Plays the design once as it is written, and then as each of its people.
 * @param {object} design a design without file problems
 * @returns {{ id: string | null, name: string, basis: string | null, design: object, play: object }[]}
 *   `design` has this person's changes in it. The first entry is nobody in particular, so its id and basis are null.
 */
export function playPeople(design, { sessions } = {}) {
  const everyone = [{ id: null, name: 'The loops as written', basis: null }, ...(design.people ?? [])];
  return everyone.map(({ id, name, basis = 'guess' }) => {
    const who = playAs(design, { as: id });
    return { id, name, basis, design: who.design, play: simulate(who.design, { sessions, player: who.player, trials: SEEDS.length * PLAYS_PER_SEED }) };
  });
}

/** Half of what a typical session holds, for someone who has to leave early. */
const halfASession = (play) => Math.max(1, Math.round(Object.values(play.actions).reduce((sum, action) => sum + action.perSession, 0) / 2));

/** A few people to start from. Every number in them is a guess, and says so. */
export function suggestPeople(design) {
  const scarce = design.resources.find(({ kind, start }) => kind === 'limit' && start >= 2);
  return [
    { id: 'in-a-hurry', name: 'Someone in a hurry', scenario: 'Has a few minutes, and often has to leave halfway.', player: { stopsAfter: halfASession(simulate(design)) } },
    ...(design.loops.some((loop) => loop.steps.some((step) => parseStep(step).optional))
      ? [{ id: 'forgetful', name: 'Someone who forgets things', scenario: 'Plays while doing something else, and misses what is not asked of them.', player: { skips: 0.3 } }] : []),
    ...(scarce
      ? [{ id: 'has-less', name: `Someone with less ${scarce.name}`, scenario: `Starts with half the ${scarce.name} that others have.`, change: { [`${scarce.id}.start`]: Math.floor(scarce.start / 2) } }] : []),
    ...(design.resources.some((resource) => resource.kind === 'money')
      ? [{ id: 'paying', name: 'Someone who pays', scenario: 'Would rather spend money than time.', player: { pays: 20 } }] : []),
  ].map((person) => ({ ...person, basis: 'guess' }));
}

/** Describes how a design plays now, as tests to edit. The numbers say what happens, not what should. */
export function suggestTests(design) {
  const players = [
    { id: 'as-written', name: 'Someone who follows the loops exactly' },
    ...(design.people?.length ? design.people.map(({ id, name }) => ({ id, name, as: id })) : [
      { id: 'in-a-hurry', name: 'Someone who stops halfway and forgets things', player: { stopsAfter: halfASession(simulate(design)), skips: 0.3 } },
      ...(design.resources.some((resource) => resource.kind === 'money') ? [{ id: 'paying', name: 'Someone who pays', player: { pays: 20 } }] : []),
    ]),
  ];
  const near = (value, room, most = Infinity) => [Math.max(0, Math.round((value - room) * 20) / 20), Math.min(most, Math.round((value + room) * 20) / 20)];
  const aims = endingsOf(design);
  // Without an ending to aim for, what piles up is the next best thing.
  const piles = aims.length ? [] : design.resources.filter((resource) => resource.kind === 'progress');
  return players.map((person) => {
    const who = playAs(design, person);
    const play = simulate(who.design, { player: who.player });
    const expect = aims.map(({ id }) => {
      const { ends } = who.design.rules.find((rule) => rule.id === id);
      const { share = 0, halfBy, perSession: often } = play.endings[id] ?? {};
      if (ends === 'session') return { of: id, perSession: near(often ?? 0, 0.1) };
      return { of: id, share: near(share, 0.1, 1), ...(halfBy && { first: [Math.max(1, Math.floor(halfBy * 0.8)), Math.ceil(halfBy * 1.2)] }) };
    });
    piles.forEach(({ id }) => {
      const end = play.atEnd[id];
      expect.push({ of: id, amount: [Math.floor(end * 0.8), Math.ceil(end * 1.2)] });
    });
    return { ...person, ...(play.stuck && { stuck: near(play.stuck.share, 0.1, 1)[1] }), expect };
  });
}
