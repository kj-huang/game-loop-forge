// Plays the loops many times over and records what happens. The simulated player
// follows the steps in order and does nothing clever. A `player` can stray from
// that: stop early, skip optional steps, never use some actions, or pay.

import { buildModel, endingsOf, parseStep } from './model.js';

const EPSILON = 1e-9;

/** Deeply nested repeats multiply quickly; a session stops here so a typo cannot hang the page. */
export const MAX_ACTIONS_PER_SESSION = 2000;
const MAX_ACTIONS_IN_TOTAL = 2_000_000;
const MIN_TRIALS = 10;
/** Once fewer plays than this are still going, "typical" stops meaning anything. */
const ENOUGH_PLAYS = 0.2;

/** Seeded random numbers (mulberry32), so a run can be repeated. */
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const quantile = (sorted, q) => sorted[Math.round((sorted.length - 1) * q)];
const ascending = (a, b) => a - b;

function playOnce(model, random, sessions, { stopsAfter = Infinity, skips = 0, avoids = [], pays }) {
  const { design, resources, actions, loops, topLoops } = model;
  const startOf = ({ kind, start = 0, cap = Infinity }) => Math.min(kind === 'money' ? pays ?? start : start, cap);
  const held = new Map(design.resources.map((resource) => [resource.id, startOf(resource)]));
  const endings = endingsOf(design);
  const firstDone = new Map();
  const timesDone = new Map(design.actions.map((action) => [action.id, 0]));
  /** For each action, the last session it happened in and how many sessions it happened in. */
  const lastDone = new Map();
  const sessionsDone = new Map(design.actions.map((action) => [action.id, 0]));
  const endingsHit = new Map();
  const earned = new Map(design.resources.map((resource) => [resource.id, 0]));
  const spent = new Map(design.resources.map((resource) => [resource.id, 0]));
  const history = [];
  const doneInSession = [];
  /** Sessions in which there was something to do, whether or not the player did it. */
  const hadSomething = [];
  let session = 0;
  let over = false;
  let stop = null;
  let cutShort = false;
  let betweenSessions = false;
  let inThisSitting = 0;
  let skipped = 0;
  let skippedInTotal = 0;
  let skippedTooOften = false;

  /** Changes an amount within its limits, and returns how much it really changed. */
  const add = (id, amount) => {
    const before = held.get(id);
    held.set(id, Math.min(resources.get(id).cap ?? Infinity, Math.max(0, before + amount)));
    return held.get(id) - before;
  };
  // Integer ranges roll integers, so {"coins": [1, 6]} behaves like a die.
  const roll = (amount) => {
    if (typeof amount === 'number') return amount;
    const [low, high] = amount;
    return Number.isInteger(low) && Number.isInteger(high)
      ? low + Math.floor(random() * (high - low + 1))
      : low + random() * (high - low);
  };
  const gainOf = (gain) => {
    if (typeof gain === 'number' || Array.isArray(gain)) return roll(gain);
    if (random() >= (gain.chance ?? 1)) return 0;
    return roll(gain.amount) * (gain.per ? held.get(gain.per) : 1);
  };
  const costOf = (cost) => (typeof cost === 'number' ? cost : cost.amount * held.get(cost.per));

  // Unless the player pays, real money is never spent, so the result shows the game a non-paying player gets.
  const isPaid = (action) => Object.keys(action.costs ?? {}).some((id) => resources.get(id).kind === 'money');

  const canDo = (action) =>
    !(pays === undefined && isPaid(action))
    && !avoids.includes(action.id)
    && Object.entries(action.needs ?? {}).every(([id, amount]) => held.get(id) >= amount - EPSILON)
    && Object.entries(action.costs ?? {}).every(([id, cost]) => held.get(id) >= costOf(cost) - EPSILON);

  // An optional step is skipped when everything it gives is already full, such as healing at full health.
  const isPointless = (action) => {
    const given = Object.keys(action.gains ?? {});
    return given.length > 0 && given.every((id) => held.get(id) >= (resources.get(id).cap ?? Infinity));
  };

  const checkEndings = () => {
    // Between sessions there is no session to end, so those rules must not hide one that ends the game.
    const hits = endings.filter((rule) => !(betweenSessions && rule.ends === 'session')
      && Object.entries(rule.when).every(([id, target]) =>
        typeof target === 'number' ? held.get(id) >= target - EPSILON : held.get(id) <= target.atMost + EPSILON));
    if (!hits.length) return;
    // Ending the game goes before ending the session. Otherwise the rule written first counts.
    const hit = hits.find((rule) => rule.ends !== 'session') ?? hits[0];
    const ends = hit.ends ?? 'game';
    stop = ends;
    over = ends === 'game';
    const before = endingsHit.get(hit.id) ?? { first: session, times: 0 };
    endingsHit.set(hit.id, { ...before, times: before.times + 1 });
  };

  const doAction = (action) => {
    // Work everything out from what the player holds now, then apply it.
    const costs = Object.entries(action.costs ?? {}).map(([id, cost]) => [id, costOf(cost)]);
    const gains = Object.entries(action.gains ?? {}).map(([id, gain]) => [id, gainOf(gain)]);
    costs.forEach(([id, amount]) => {
      add(id, -amount);
      spent.set(id, spent.get(id) + amount);
    });
    gains.forEach(([id, amount]) => {
      add(id, amount);
      earned.set(id, earned.get(id) + amount);
    });
    if (action.risk && random() < action.risk.chance) {
      Object.entries(action.risk.lose).forEach(([id, amount]) => spent.set(id, spent.get(id) - add(id, -amount)));
    }
    timesDone.set(action.id, timesDone.get(action.id) + 1);
    if (!firstDone.has(action.id)) firstDone.set(action.id, session);
    if (lastDone.get(action.id) !== session) {
      lastDone.set(action.id, session);
      sessionsDone.set(action.id, sessionsDone.get(action.id) + 1);
    }
    doneInSession[session - 1] += 1;
    if (doneInSession[session - 1] >= MAX_ACTIONS_PER_SESSION) {
      cutShort = true;
      stop = 'session';
    }
    inThisSitting += 1;
    if (!betweenSessions && inThisSitting >= stopsAfter) stop = 'session';
    checkEndings();
  };

  // Losing a run ends the sitting, and the long game still moves on afterwards.
  const leaveSession = () => {
    betweenSessions = true;
    if (stop === 'session' && doneInSession[session - 1] < MAX_ACTIONS_PER_SESSION) stop = null;
  };

  /** The player could have done this and chose not to, which is different from having nothing to do. */
  const skip = () => {
    hadSomething[session - 1] = true;
    skippedInTotal += 1;
    // Past the limit, a round of nothing but skips ends its loop, so huge repeats come to an end.
    if (skipped < MAX_ACTIONS_PER_SESSION) skipped += 1;
    else skippedTooOften = true;
  };

  /** Whether going round this loop now would lead to an action. */
  const wouldStart = (loop) => {
    for (const step of loop.steps) {
      const { id, optional } = parseStep(step);
      const action = actions.get(id);
      if (action ? canDo(action) && !(optional && isPointless(action)) : wouldStart(loops.get(id))) return true;
      if (!optional) return false;
    }
    return false;
  };

  /** Goes round a loop. Returns how many actions were carried out. */
  const runLoop = (loop) => {
    if (betweenSessions && loop.scale === 'session') {
      // A long loop can contain the sitting itself, and the sitting has its own endings.
      betweenSessions = false;
      inThisSitting = 0;
      const played = runLoop(loop);
      leaveSession();
      return played;
    }
    let total = 0;
    for (let round = 0; round < (loop.repeat ?? 1) && !stop; round += 1) {
      let done = 0;
      const skippedBefore = skipped;
      for (const step of loop.steps) {
        const { id, optional } = parseStep(step);
        const action = actions.get(id);
        const open = action && canDo(action) && !(optional && isPointless(action));
        if (optional && skips && random() < skips) {
          if (action ? open : wouldStart(loops.get(id))) skip();
          continue;
        }
        const skippedSoFar = skippedInTotal;
        const count = action ? Number(open) : runLoop(loops.get(id));
        if (action && count) {
          hadSomething[session - 1] = true;
          doAction(action);
        }
        done += count;
        // A step that came to nothing ends the round, unless the player only skipped what was in it.
        if (stop || (count === 0 && !optional && skippedInTotal === skippedSoFar)) break;
      }
      total += done;
      if (done === 0 && skipped === skippedBefore) break;
    }
    return total;
  };

  while (session < sessions && !over) {
    session += 1;
    doneInSession.push(0);
    hadSomething.push(false);
    stop = null;
    betweenSessions = false;
    inThisSitting = 0;
    skipped = 0;
    for (const resource of design.resources) {
      // What a player pays is a total, so it is not handed out again.
      if (resource.resets && !(resource.kind === 'money' && pays !== undefined)) held.set(resource.id, startOf(resource));
    }
    for (const loop of topLoops) {
      if (loop.scale === 'long' && !betweenSessions) leaveSession();
      // The other loops of this session are over, but a long loop may still follow.
      if (stop) continue;
      runLoop(loop);
    }
    history.push(new Map(held));
  }
  return { history, over, endingsHit, firstDone, timesDone, sessionsDone, earned, spent, doneInSession, hadSomething, skippedInTotal, cutShort: cutShort || skippedTooOften };
}

/**
 * @param {object} design a design without file problems
 * @param {{ sessions?: number, trials?: number, seed?: number, player?: { stopsAfter?: number, skips?: number, avoids?: string[], pays?: number } }} [options]
 * @returns {{
 *   sessions: number, trials: number,
 *   resources: Record<string, {low: number, mid: number, high: number}[]>, after each session, among plays still going
 *   atEnd: Record<string, number>, what a typical play holds when it is over
 *   flow: Record<string, {earned: number, spent: number}>, per session; what a risk takes counts as spent
 *   actions: Record<string, {reached: number, first: number | null, halfBy: number | null, perSession: number, inSessions: number}>,
 *     `inSessions` is the share of all sessions played in which it happens at least once.
 *   endings: Record<string, {share: number, session: number, halfBy: number | null, perSession: number}>,
 *     `first` and `session` are typical among the plays in which it happens. `halfBy` is the session
 *     by which it has happened in half of all plays, or null.
 *   stuck: {share: number, session: number} | null,
 *   cutShort: boolean,
 * }}
 */
export function simulate(design, { sessions = design.lasts ?? 30, trials: wanted = 200, seed = 1, player = {} } = {}) {
  const model = buildModel(design);
  const random = randomFrom(seed);
  const runs = [];
  for (let actions = 0; runs.length < wanted && (runs.length < MIN_TRIALS || actions < MAX_ACTIONS_IN_TOTAL);) {
    const run = playOnce(model, random, sessions, player);
    runs.push(run);
    actions += run.doneInSession.reduce((sum, count) => sum + count, run.skippedInTotal);
  }
  const trials = runs.length;

  const halfBy = (sortedFirsts) => sortedFirsts[Math.round((trials - 1) / 2)] ?? null;

  const resources = {};
  const atEnd = {};
  for (const { id } of design.resources) {
    atEnd[id] = quantile(runs.map((run) => run.history.at(-1).get(id)).sort(ascending), 0.5);
    resources[id] = [];
    for (let i = 0; i < sessions; i += 1) {
      const values = runs.filter((run) => i < run.history.length).map((run) => run.history[i].get(id)).sort(ascending);
      if (values.length < trials * ENOUGH_PLAYS) break;
      resources[id].push({ low: quantile(values, 0.1), mid: quantile(values, 0.5), high: quantile(values, 0.9) });
    }
  }

  const played = runs.reduce((sum, run) => sum + run.history.length, 0);
  const actions = {};
  for (const { id } of design.actions) {
    const firsts = runs.filter((run) => run.firstDone.has(id)).map((run) => run.firstDone.get(id)).sort(ascending);
    actions[id] = {
      reached: firsts.length / trials,
      first: firsts.length ? quantile(firsts, 0.5) : null,
      halfBy: halfBy(firsts),
      perSession: runs.reduce((sum, run) => sum + run.timesDone.get(id), 0) / played,
      inSessions: runs.reduce((sum, run) => sum + run.sessionsDone.get(id), 0) / played,
    };
  }

  const flow = {};
  for (const { id } of design.resources) {
    const perSession = (key) => runs.reduce((sum, run) => sum + run[key].get(id), 0) / played;
    flow[id] = { earned: perSession('earned'), spent: perSession('spent') };
  }

  const endings = {};
  for (const { id } of design.rules) {
    const hits = runs.map((run) => run.endingsHit.get(id)).filter(Boolean);
    if (!hits.length) continue;
    const firsts = hits.map((hit) => hit.first).sort(ascending);
    endings[id] = {
      share: hits.length / trials,
      session: quantile(firsts, 0.5),
      halfBy: halfBy(firsts),
      perSession: hits.reduce((sum, hit) => sum + hit.times, 0) / played,
    };
  }

  // Stuck: from some session to the last one, there was nothing the player could do.
  const stuckAt = runs
    .filter((run) => !run.over && !run.hadSomething.at(-1))
    .map((run) => run.hadSomething.lastIndexOf(true) + 2)
    .sort(ascending);
  const stuck = stuckAt.length ? { share: stuckAt.length / trials, session: quantile(stuckAt, 0.5) } : null;

  return { sessions, trials, resources, atEnd, flow, actions, endings, stuck, cutShort: runs.some((run) => run.cutShort) };
}
