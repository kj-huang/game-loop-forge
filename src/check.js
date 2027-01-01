// Runs the checks in the only order that makes sense: is the file well formed,
// do its ids line up, and only then, does the design work.

import { buildModel, changeDesign, endingsOf, findNestingCycle, mentions, parseStep } from './model.js';
import { readDrives } from './drives.js';
import { readHabit } from './habit.js';
import { simulate } from './simulate.js';
import { validate } from './schema.js';
import { cardsFor, drivesById, nationcraft, phases, schema } from './data.js';
import { checks, checksById } from './checks.js';

/** Problems that stop everything else. They are explained here because they are not opinions. */
export const fileProblems = {
  'bad-format': { title: 'The file does not fit the format', fix: 'Correct the field named in the message. docs/format.md lists every field.' },
  'duplicate-id': { title: 'Two things share an id', fix: 'Rename one of them. Resources, actions, loops and rules share one set of ids. Cards have their own.' },
  'unknown-id': { title: 'An id points at nothing', fix: 'Correct the spelling, or add the missing entry.' },
  'loop-in-itself': { title: 'A loop contains itself', fix: 'Remove the step that points back to a loop already being played.' },
};
const unusedAccept = { title: 'An accepted check no longer applies', fix: 'Delete the entry from "accept".' };

/** Everything that can stand in square brackets after a finding, with its explanation. */
export const explanations = new Map([...checksById, ...Object.entries(fileProblems), ['unused-accept', unusedAccept]]);

const problem = (check, on, message) => ({ check, level: 'error', group: 'file', on, message, ...fileProblems[check] });

function findOrderProblems(design) {
  const problems = [];
  design.actions.forEach((action) => Object.entries(action.gains ?? {}).forEach(([id, gain]) => {
    const range = gain.amount ?? gain;
    if (Array.isArray(range) && range[0] > range[1]) {
      problems.push(problem('bad-format', action.id, `The action "${action.id}" gives ${range[0]} to ${range[1]} "${id}". Write the smaller number first.`));
    }
  }));
  for (const { id, expect = [] } of design.tests ?? []) {
    for (const wish of expect) {
      Object.entries(wish).filter(([, range]) => Array.isArray(range) && range[0] > range[1]).forEach(([what, range]) =>
        problems.push(problem('bad-format', null, `The test "${id}" wants ${what} from ${range[0]} to ${range[1]}. Write the smaller number first.`)));
    }
  }
  const goals = design.nation?.goals ?? [];
  new Set(goals.filter((id, i) => goals.indexOf(id) !== i))
    .forEach((id) => problems.push(problem('bad-format', null, `nation.goals lists "${id}" more than once. Each goal has one place in the order.`)));
  const { min, max } = design.players ?? {};
  if (min > max) problems.push(problem('bad-format', null, `players.max is ${max}, which is less than players.min, ${min}.`));
  return problems;
}

function findIdProblems(design) {
  const problems = [];
  const resources = new Set(design.resources.map((r) => r.id));
  const actions = new Set(design.actions.map((a) => a.id));
  const loops = new Set(design.loops.map((l) => l.id));
  const seen = new Set();
  for (const { id } of [...design.resources, ...design.actions, ...design.loops, ...design.rules]) {
    if (seen.has(id)) problems.push(problem('duplicate-id', id, `"${id}" is used more than once.`));
    seen.add(id);
  }

  const expect = (known, id, what, where, on) => {
    if (!known(id)) problems.push(problem('unknown-id', on, `${where} mentions "${id}", and there is no ${what} with that id.`));
  };
  const resource = (id) => resources.has(id);
  const known = cardsFor(design);
  const card = (id) => known.has(id);
  const own = (design.ownCards ?? []).map(({ id }) => id);
  new Set(own.filter((id, i) => own.indexOf(id) !== i))
    .forEach((id) => problems.push(problem('duplicate-id', null, `"ownCards" has more than one card called "${id}".`)));

  for (const action of design.actions) {
    const where = `The action "${action.id}"`;
    const amounts = [action.needs, action.costs, action.gains, action.risk?.lose].map((entry) => entry ?? {});
    const ids = amounts.flatMap((entry) => [...Object.keys(entry), ...Object.values(entry).map((amount) => amount.per).filter(Boolean)]);
    new Set(ids).forEach((id) => expect(resource, id, 'resource', where, action.id));
    action.cards?.forEach((id) => expect(card, id, 'card', where, action.id));
  }
  for (const loop of design.loops) {
    loop.steps.map((step) => parseStep(step).id)
      .forEach((id) => expect((x) => actions.has(x) || loops.has(x), id, 'action or loop', `The loop "${loop.id}"`, loop.id));
  }
  for (const rule of design.rules) {
    const where = `The rule "${rule.id}"`;
    Object.keys(rule.when ?? {}).forEach((id) => expect(resource, id, 'resource', where, rule.id));
    mentions(rule.text).forEach((id) => expect((x) => resources.has(x) || actions.has(x), id, 'resource or action', where, rule.id));
    if (rule.from) expect(card, rule.from, 'card', where, rule.id);
  }
  for (const [phase, { cards = [] }] of Object.entries(design.journey ?? {})) {
    cards.forEach((id) => expect(card, id, 'card', `The ${phase} phase`, phase));
  }
  const nameable = new Set([...seen, ...drivesById.keys(), ...phases.map((phase) => phase.id), ...nationcraft.variables.map((variable) => variable.id), ...(design.people ?? []).map((person) => person.id)]);
  for (const entry of design.accept ?? []) {
    expect((id) => checksById.has(id), entry.check, 'check', 'The "accept" list', null);
    if (entry.on) expect((id) => nameable.has(id), entry.on, 'resource, action, loop, rule, drive, phase, variable or person', 'The "accept" list', null);
  }
  return problems;
}

/** What goes wrong when a person or a test changes the design, in words that follow its name. Null when nothing does. */
function findChangeProblem({ nation, people, tests, accept, ...design }, changes) {
  try {
    const [first] = findFileProblems(changes.reduce((changed, change = {}) => changeDesign(changed, change), design));
    return first ? { check: first.check, says: `changes the design in a way that does not work: ${first.message}` } : null;
  } catch (error) {
    return { check: 'bad-format', says: `cannot make its change. ${error.message}` };
  }
}

const findAvoided = (design, player) => (player?.avoids ?? []).filter((id) => !design.actions.some((action) => action.id === id))
  .map((id) => ({ check: 'unknown-id', says: `avoids "${id}", and there is no action with that id.` }));

function findPeopleProblems(design) {
  const { people = [] } = design;
  const ids = people.map(({ id }) => id);
  return [
    ...[...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].map((id) => problem('duplicate-id', null, `"people" has more than one person called "${id}".`)),
    ...people.flatMap(({ id, player, change }) => [...findAvoided(design, player), findChangeProblem(design, [change])].filter(Boolean)
      .map(({ check, says }) => problem(check, null, `The person "${id}" ${says}`))),
  ];
}

function findTestProblems(design) {
  const { tests = [], people = [] } = design;
  const problems = [];
  const resources = new Set(design.resources.map(({ id }) => id));
  const actions = new Set(design.actions.map(({ id }) => id));
  const endings = new Set(endingsOf(design).map(({ id }) => id));
  const ids = tests.map(({ id }) => id);
  new Set(ids.filter((id, i) => ids.indexOf(id) !== i))
    .forEach((id) => problems.push(problem('duplicate-id', null, `"tests" has more than one test called "${id}".`)));

  design.nation?.groups?.filter(({ test }) => test && !ids.includes(test)).forEach(({ who, test }) =>
    problems.push(problem('unknown-id', null, `The group "${who}" names the test "${test}", and there is no test with that id.`)));

  for (const { id, as, player, change, sessions = design.lasts ?? 30, expect = [] } of tests) {
    const wrong = (check, message) => problems.push(problem(check, null, `The test "${id}" ${message}`));
    const person = people.find((someone) => someone.id === as);
    if (as && !person) wrong('unknown-id', `plays as "${as}", and "people" has nobody with that id.`);
    findAvoided(design, player).forEach(({ check, says }) => wrong(check, says));
    for (const { of, at, ...wanted } of expect) {
      const isResource = resources.has(of);
      if (!isResource && !actions.has(of) && !endings.has(of)) {
        wrong('unknown-id', `expects something of "${of}", and that is not the id of a resource, an action, or a win, lose or end rule with a "when".`);
        continue;
      }
      const measured = isResource ? ['amount'] : ['share', 'first', 'perSession'];
      const misplaced = Object.keys(wanted).filter((what) => !measured.includes(what));
      if (misplaced.length) wrong('bad-format', `expects ${misplaced.map((what) => `"${what}"`).join(' and ')} of "${of}". ${isResource ? 'A resource has "amount"' : 'An action or a rule has "share", "first" and "perSession"'}.`);
      else if (!Object.keys(wanted).length) wrong('bad-format', `does not say what it expects of "${of}".`);
      if (at && !isResource) wrong('bad-format', `uses "at" with "${of}". Only the amount of a resource has one.`);
      if (at > sessions) wrong('bad-format', `looks at session ${at}, and only ${sessions} are played.`);
    }
    const clash = findChangeProblem(design, [person?.change, change]);
    if (clash) wrong(clash.check, clash.says);
  }
  return problems;
}

/** Everything that keeps a file from being used. An empty list means it can be simulated. */
export function findFileProblems(design) {
  const misfits = validate(design, schema);
  if (misfits.length) return misfits.map(({ path, message }) => problem('bad-format', null, `${path || 'The file'} ${message}.`));
  for (const find of [findOrderProblems, findIdProblems]) {
    const problems = find(design);
    if (problems.length) return problems;
  }
  const cycle = findNestingCycle(design);
  if (cycle) return [problem('loop-in-itself', cycle[0], `${cycle.join(' → ')}`)];
  const unclear = findPeopleProblems(design);
  return unclear.length ? unclear : findTestProblems(design);
}

/**
 * Checks a parsed design file.
 * `play`, `reading` and `habit` are null when the file itself has problems.
 */
export function checkDesign(design, options = {}) {
  const problems = findFileProblems(design);
  if (problems.length) return { findings: problems, accepted: [], play: null, reading: null, habit: null };

  const model = buildModel(design);
  const play = simulate(design, options);
  const reading = readDrives(design);
  const habit = readHabit(design, model, play);
  const context = { design, model, play, reading, habit };

  const waivers = (design.accept ?? []).map((entry) => ({ ...entry, used: false }));
  const findings = [];
  const accepted = [];
  for (const { run, ...check } of checks) {
    for (const { on, message } of run(context)) {
      const finding = { check: check.id, level: check.level, group: check.group, on, message, title: check.title, why: check.why, fix: check.fix, basis: check.basis };
      const waiver = check.level !== 'error' && waivers.find((entry) => entry.check === check.id && (!entry.on || entry.on === on));
      if (waiver) {
        waiver.used = true;
        accepted.push({ ...finding, because: waiver.because });
      } else {
        findings.push(finding);
      }
    }
  }
  for (const entry of waivers.filter(({ used }) => !used)) {
    const isError = checksById.get(entry.check).level === 'error';
    findings.push({
      check: 'unused-accept', level: 'question', group: 'file', on: entry.on ?? null, ...unusedAccept,
      ...(isError && { title: 'An error cannot be accepted' }),
      message: isError
        ? `"${entry.check}" is an error, and errors cannot be accepted. Can the entry go?`
        : `You accepted "${entry.check}"${entry.on ? ` on "${entry.on}"` : ''}, and it no longer comes up. Can the entry go?`,
    });
  }

  const order = ['error', 'warning', 'question'];
  findings.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  return { findings, accepted, play, reading, habit };
}
