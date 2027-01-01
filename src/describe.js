// Puts the numbers and ids of a design file into words.

import { conditionsOf, nationcraft } from './data.js';
import { endingsOf, mentions, parseStep } from './model.js';

const nameOf = (design, id) => [...design.resources, ...design.actions, ...design.loops].find((thing) => thing.id === id)?.name ?? id;
const range = (amount) => (Array.isArray(amount) ? (amount[0] === amount[1] ? `${amount[0]}` : `${amount[0]} to ${amount[1]}`) : `${amount}`);

/** Two digits are enough, and rare odds never round down to zero. */
export const describeOdds = (chance) => `${Number((chance * 100).toPrecision(2))}%`;

export function describeAmount(design, id, amount) {
  const name = nameOf(design, id);
  if (typeof amount === 'number' || Array.isArray(amount)) return `${range(amount)} ${name}`;
  const each = amount.per ? ` for each ${nameOf(design, amount.per)}` : '';
  const chance = (amount.chance ?? 1) < 1 ? ` (${describeOdds(amount.chance)} of the time)` : '';
  return `${range(amount.amount)} ${name}${each}${chance}`;
}

export const describeAmounts = (design, amounts = {}) =>
  Object.entries(amounts).map(([id, amount]) => describeAmount(design, id, amount)).join(', ');

/** "Gather ×7 → Craft, if possible → again" */
export function describeLoop(design, loop) {
  const steps = loop.steps.map((step) => {
    const { id, optional } = parseStep(step);
    const inner = design.loops.find((other) => other.id === id);
    const times = inner?.repeat > 1 ? ` ×${inner.repeat}` : '';
    return `${nameOf(design, id)}${times}${optional ? ' (if possible)' : ''}`;
  });
  return `${steps.join(' → ')} → again`;
}

/** Rule text split into plain strings and { id, name } references. */
export function ruleParts(design, text) {
  const known = new Set(mentions(text));
  return text.split(/(\{[^{}]*\})/).filter(Boolean).map((part) => {
    const id = part.slice(1, -1);
    return part.startsWith('{') && known.has(id) ? { id, name: nameOf(design, id) } : part;
  });
}

export const describeWhen = (design, when) => Object.entries(when)
  .map(([id, target]) => (typeof target === 'number' ? `${nameOf(design, id)} is ${target} or more` : `${nameOf(design, id)} is ${target.atMost} or less`))
  .join(' and ');

export const ruleTypes = {
  setup: 'Setting up',
  turn: 'Playing',
  limit: 'Limits',
  score: 'Scoring',
  win: 'Winning',
  lose: 'Losing',
  end: 'Ending',
  care: 'Looking after the player',
};

const round = (amount) => Math.round(amount * 10) / 10;
const percent = (share) => `${Math.round(share * 1000) / 10}%`;
const exactPercent = (share) => `${Number((share * 100).toFixed(4))}%`;

/** Rounds a measurement, with as many digits as it takes to show on which side of a limit it is. */
function roundNear(value, [low, high], digits = 1) {
  const fits = (number) => number >= low - 1e-9 && number <= high + 1e-9;
  for (let more = digits; more < 6; more += 1) {
    const short = Number(value.toFixed(more));
    if (fits(short) === fits(value)) return short;
  }
  return value;
}

/** One measurement of the harness in words: "Homes lit after session 10: 3, wanted 2 to 5". */
export function describeResult(design, { of, measure, at, wanted, value }) {
  const name = design.rules.some((rule) => rule.id === of) ? `The rule "${of}"` : `"${nameOf(design, of)}"`;
  const [low, high] = wanted;
  const span = (show, unit = '') => (low === high ? `${show(low)}${unit}` : `${show(low)} to ${show(high)}${unit}`);
  const says = {
    share: () => `${name} comes up in ${exactPercent(roundNear(value, wanted, 3))} of plays, wanted ${span(exactPercent)}`,
    first: () => (value === null ? `${name} does not come up in most plays, wanted in session ${span(String)}` : `${name} first comes up in session ${value}, wanted ${span(String)}`),
    perSession: () => `${name} comes up ${roundNear(value, wanted)} times per session, wanted ${span(String)}`,
    amount: () => `${name} ${at ? `after session ${at}` : 'at the end'}: ${value === null ? 'too few plays get that far' : roundNear(value, wanted)}, wanted ${span(String)}`,
    stuck: () => `${exactPercent(roundNear(value, wanted, 3))} of plays run out of things to do, wanted ${high === 0 ? 'none' : `at most ${exactPercent(high)}`}`,
  };
  return says[measure]();
}

/** The results of all tests as lines of text. */
export function describeTests(design, tests) {
  const lines = tests.flatMap((test) => [
    `${test.passed ? 'ok   ' : 'FAIL '} ${test.name} [${test.id}]`,
    ...test.results.map((result) => `      ${result.passed ? ' ' : '✗'} ${describeResult(design, result)}${result.close ? ' (close call)' : ''}`),
  ]);
  const passed = tests.filter((test) => test.passed).length;
  lines.push('', `${passed} of ${tests.length} tests hold.`);
  if (tests.some((test) => test.results.some((result) => result.close))) {
    lines.push('A close call can go the other way with different luck. Widen the range, or move the design away from the edge.');
  }
  return lines;
}

/** Tests or people as JSON for a person to read and edit, with each range on one line. */
export const writeTests = (tests) => JSON.stringify(tests, null, 2).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]');

export const goalNames = (nation) => (nation.goals ?? []).map((id) => nationcraft.goals.find((goal) => goal.id === id).name);

/** Scored conditions as rows: name, score, what it means, how we know, what the design does. */
export const conditionRows = (nation) => conditionsOf(nation).map(({ name, score, means, because, so }) => [name, score, means ?? '', because ?? '', so ?? '']);

/** How often an ending comes up, and when, for a cell of a table. */
function describeEnding(rule, play) {
  const hit = play.endings[rule.id];
  if (!hit) return 'never';
  return rule.ends === 'session' ? `${percent(hit.perSession)} of sessions` : `${percent(hit.share)}, session ${hit.session}`;
}

const bases = { guess: 'a guess', asked: 'what people said', measured: 'measured' };

/** What the simulation knows about a person, as short phrases. */
export function describePerson(design, { player = {}, change = {} }) {
  const { stopsAfter, skips, avoids = [], pays } = player;
  return [
    stopsAfter && `stops after ${stopsAfter} action${stopsAfter === 1 ? '' : 's'}`,
    skips && `skips ${describeOdds(skips)} of the optional steps`,
    avoids.length && `never does ${avoids.map((id) => `"${nameOf(design, id)}"`).join(' or ')}`,
    pays !== undefined && `has ${pays} to pay with`,
    ...Object.entries(change).map(([field, value]) => (value === null ? `no ${field}` : `${field} is ${JSON.stringify(value)}`)),
  ].filter(Boolean);
}

/** How the design plays for each of its people, as the rows of a table. The first row is the head. */
export function describePeople(design, played) {
  // One person's change can add an ending or take one away.
  const ids = [...new Set(played.flatMap((person) => endingsOf(person.design).map((rule) => rule.id)))];
  const endings = design.rules.filter((rule) => ids.includes(rule.id));
  // Without an ending to aim for, what piles up is the next best thing.
  const piles = endings.some((rule) => rule.ends !== 'session') ? [] : design.resources.filter((resource) => resource.kind === 'progress');
  return [
    ['Who', ...endings.map((rule) => `${rule.type} "${rule.id}"`), ...piles.map(({ name }) => `${name} at the end`), 'Nothing left to do', 'The numbers are'],
    ...played.map(({ name, basis, play, design: theirs }) => [
      name,
      ...endings.map(({ id }) => {
        const rule = endingsOf(theirs).find((other) => other.id === id);
        return rule ? describeEnding(rule, play) : '–';
      }),
      ...piles.map(({ id }) => String(round(play.atEnd[id]))),
      percent(play.stuck?.share ?? 0),
      bases[basis] ?? '–',
    ]),
  ];
}

/** What a table of people can be relied on for. */
export function describeTrust(played) {
  const people = played.filter(({ id }) => id);
  const guessed = people.filter(({ basis }) => basis === 'guess').length;
  return `${guessed ? `${guessed === people.length ? (guessed === 1 ? 'This person is a guess' : 'All of these people are guesses') : `${guessed} of these ${people.length} people ${guessed === 1 ? 'is a guess' : 'are guesses'}`}. ` : ''}The table shows what the rules do with these numbers. It does not predict what real people will do.`;
}

/** What the harness found for each value of one field, as the rows of a table. */
export function describeComparison(design, runs) {
  const good = runs.filter((run) => run.play);
  const row = (name, show) => ({ name, cells: runs.map((run) => (run.play ? show(run) : '–')) });
  const endings = endingsOf(design).map((rule) => row(`${rule.type} "${rule.id}"`, ({ play }) => describeEnding(rule, play)));
  return [
    ...endings,
    ...design.resources.map(({ id, name }) => row(`${name} at the end`, ({ play }) => String(round(play.atEnd[id])))),
    ...(good.some(({ play }) => play.stuck) ? [row('Nothing left to do', ({ play }) => percent(play.stuck?.share ?? 0))] : []),
    ...(good.some(({ tests }) => tests.of) ? [row('Tests that hold', ({ tests }) => `${tests.passed} of ${tests.of}`)] : []),
  ];
}

/** A simulation as a small table: what a typical player holds at a few points, and how it ends. */
export function describePlay(design, play) {
  const played = Math.max(1, ...design.resources.map((resource) => play.resources[resource.id].length));
  const marks = [...new Set([0, 0.1, 0.25, 0.5, 0.75, 1].map((share) => Math.round((played - 1) * share)))];
  return {
    sessions: marks.map((i) => i + 1),
    rows: design.resources.map(({ id, name }) => ({ name, amounts: marks.map((i) => round(play.resources[id][i]?.mid ?? 0)) })),
    endings: endingsOf(design).map((rule) => {
      if (!play.endings[rule.id]) return `${rule.type} "${rule.id}": never`;
      const { share, session, perSession } = play.endings[rule.id];
      return rule.ends === 'session'
        ? `${rule.type} "${rule.id}": ends ${Math.round(perSession * 100)}% of sessions`
        : `${rule.type} "${rule.id}": ${Math.round(share * 100)}% of plays, typically in session ${session}`;
    }),
  };
}
