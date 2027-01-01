// The tools that come with the forge. Your own tools go in my-tools.js.

import * as z from 'zod/v4';
import { isDeepStrictEqual } from 'node:util';
import {
  archetypes, cards as builtInCards, checkDesign, compareValues, describeComparison, describePlay, describeTests, drives,
  explanations, findFileProblems, forge, nationcraft, phases, runTests, schema, suggestTests, writeReport, writeTests,
} from 'game-loop-forge';

const text = (value) => ({ content: [{ type: 'text', text: value }] });
const failed = (value) => ({ ...text(value), isError: true });
const ids = (items) => items.map((item) => item.id);

const readOnly = { readOnlyHint: true, openWorldHint: false };
const writes = { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false };

const name = z.string().describe('File name of the design without .json, for example "night-market"');
const replace = z.boolean().default(false).describe('Overwrite a design that already has this name');
const driveIds = drives.map((drive) => `${drive.id} (${drive.name})`).join(', ');

function describeFindings({ findings, accepted }, tests) {
  const next = tests?.length ? 'What is left are its tests, see forge_run_tests.' : 'The next step is a playtest with real people.';
  if (!findings.length) return `Nothing to fix${accepted.length ? `, ${accepted.length} accepted on purpose` : ''}. ${next}`;
  const lines = findings.map((finding) => `- ${finding.level}: ${finding.message}\n  What to do: ${finding.fix} [${finding.check}]`);
  return `${findings.length} to look at${accepted.length ? `, ${accepted.length} accepted on purpose` : ''}:\n${lines.join('\n')}`
    .replaceAll('docs/format.md', 'forge_describe_format');
}

/** Which tests, or people that tests play as, differ from the saved version. An AI must not move the goalposts without saying so. */
function changedEntries(before = [], after = []) {
  const old = new Map(before.map((entry) => [entry.id, entry]));
  const now = new Map(after.map((entry) => [entry.id, entry]));
  return [...new Set([...old.keys(), ...now.keys()])].filter((id) => !isDeepStrictEqual(old.get(id), now.get(id)))
    .map((id) => `"${id}" was ${!old.has(id) ? 'added' : now.has(id) ? 'changed' : 'removed'}`);
}

/** Saves a design, unless the file itself is broken. */
function save(store, designName, design, options) {
  const result = checkDesign(design);
  if (result.findings.some((finding) => finding.group === 'file' && finding.level === 'error')) {
    return failed(`Not saved, because the design cannot be read.\n${describeFindings(result)}`);
  }
  let moved = [];
  let recast = [];
  let unread = false;
  try {
    if (options.replace && store.hasDesign(designName)) {
      const before = store.readDesign(designName);
      moved = changedEntries(before.tests, design.tests);
      recast = changedEntries(before.people, design.people);
    }
  } catch {
    unread = true; // A damaged file is a good reason to replace it, so it must not get in the way.
  }
  store.writeDesign(designName, design, options);
  return text([
    `Saved as "${designName}".`,
    describeFindings(result, design.tests),
    ...(design.tests?.length ? ['', 'Tests:', ...describeTests(design, runTests(design))] : []),
    ...(moved.length ? ['', `The tests themselves are different now: ${moved.join(', ')}. Tell the person.`] : []),
    ...(recast.length ? ['', `The people in the design are different now, and so is what its tests ask for: ${recast.join(', ')}. Tell the person.`] : []),
    ...(unread ? ['', 'The file it replaced could not be read, so nobody can say whether its tests were the same. Tell the person.'] : []),
  ].join('\n'));
}

export function registerForgeTools(server, store) {
  server.registerTool('forge_list_starters', {
    title: 'List starter loops',
    description: 'List the loops a new design can start from, including the person\'s own. Use an id with forge_new_design.',
    annotations: readOnly,
  }, async () => {
    const line = (starter) => `- ${starter.id} (${starter.kind}): ${starter.name}. ${starter.goodFor}.`;
    const own = store.readLibrary().starters;
    return text([...(own.length ? ['Their own:', ...own.map(line), '', 'Built in:'] : []), ...archetypes.map(line)].join('\n'));
  });

  server.registerTool('forge_list_cards', {
    title: 'List mechanic cards',
    description: 'List mechanics with a starting rule for each, including the person\'s own. Filter by Core Drive or phase to keep the list short. Add a card to a design by putting its id in "cards" on an action or a phase. The person\'s own cards come as JSON: also copy that JSON into the list "ownCards" in the design.',
    inputSchema: z.strictObject({
      drive: z.enum(ids(drives)).optional().describe(`One Core Drive: ${driveIds}`),
      phase: z.enum(ids(phases)).optional().describe('One phase of the player\'s journey'),
    }),
    annotations: readOnly,
  }, async ({ drive, phase }) => {
    const own = store.readLibrary().cards;
    const fits = (card) => (!drive || card.drive === drive) && (!phase || card.phases.includes(phase));
    const lines = [
      ...own.filter(fits).map((card) => `- ${card.id} (their own): ${JSON.stringify(card)}`),
      ...builtInCards.filter((card) => fits(card) && !own.some(({ id }) => id === card.id))
        .map((card) => `- ${card.id} [${card.drive}; ${card.phases.join(', ')}] ${card.name}: ${card.what}\n  Rule: ${card.rule}`),
    ];
    return text(lines.join('\n') || 'No card fits both filters. Leave one out.');
  });

  server.registerTool('forge_new_design', {
    title: 'Make a new design',
    description: 'Make a first design from a starter loop and up to three Core Drives, save it, and return what to work on. The result is a scaffold. Its words should be replaced with the person\'s own.',
    inputSchema: z.strictObject({
      name,
      title: z.string().min(1).describe('What the game is called'),
      starter: z.string().describe('Id from forge_list_starters'),
      drives: z.array(z.enum(ids(drives))).max(3).default([]).describe(`Why people should want to play, strongest first: ${driveIds}`),
      pitch: z.string().optional().describe('One sentence: who the player is, what they do, why they care'),
      who: z.string().optional().describe('The people it is for'),
      minors: z.boolean().optional().describe('True when children or teenagers are likely to play'),
      nation: z.string().optional().describe('Only for a design meant for a whole country, region or city: its name. Adds conditions, goals and groups to fill in. See forge_list_conditions.'),
      replace,
    }),
    annotations: writes,
  }, async ({ name: designName, replace: overwrite, ...brief }) => save(store, designName, forge(brief, store.readLibrary()), { replace: overwrite }));

  server.registerTool('forge_list_designs', {
    title: 'List saved designs',
    description: 'List the designs saved on this computer.',
    annotations: readOnly,
  }, async () => text(store.listDesigns().map((item) => `- ${item}`).join('\n') || 'No designs yet. Make one with forge_new_design.'));

  server.registerTool('forge_read_design', {
    title: 'Read a design',
    description: 'Return a saved design as JSON, ready to edit and send back with forge_save_design.',
    inputSchema: z.strictObject({ name }),
    annotations: readOnly,
  }, async ({ name: designName }) => text(JSON.stringify(store.readDesign(designName), null, 2)));

  server.registerTool('forge_describe_format', {
    title: 'Describe the design format',
    description: 'Return the JSON Schema of a design, with a description of every field. Read it once before editing a design.',
    annotations: readOnly,
  }, async () => text(JSON.stringify(schema)));

  server.registerTool('forge_save_design', {
    title: 'Save a design',
    description: 'Save a whole design after editing it, and return what the checks say. To change an existing design, read it first, send all of it back, and set replace to true.',
    inputSchema: z.strictObject({
      name,
      design: z.record(z.string(), z.unknown()).describe('The complete design. forge_describe_format explains the fields.'),
      replace,
    }),
    annotations: writes,
  }, async ({ name: designName, design, replace: overwrite }) => save(store, designName, design, { replace: overwrite }));

  server.registerTool('forge_check_design', {
    title: 'Check a design',
    description: 'Look for contradictions, dead ends, runaway amounts, unclear rules and pressure on the player. Errors must be fixed. Questions are for the person to answer.',
    inputSchema: z.strictObject({ name }),
    annotations: readOnly,
  }, async ({ name: designName }) => {
    const design = store.readDesign(designName);
    return text(describeFindings(checkDesign(design), design.tests));
  });

  server.registerTool('forge_play_design', {
    title: 'Simulate a design',
    description: 'Play the loops 200 times and show what a typical player holds over time and how the game ends. The simulated player follows the loops exactly and never pays.',
    inputSchema: z.strictObject({
      name,
      sessions: z.number().int().min(1).max(365).optional().describe('How many sessions to play. Leave it out to use the design\'s own length.'),
    }),
    annotations: readOnly,
  }, async ({ name: designName, sessions }) => {
    const design = store.readDesign(designName);
    const result = checkDesign(design, sessions ? { sessions } : {});
    if (!result.play) return failed(describeFindings(result));
    const table = describePlay(design, result.play);
    return text([
      `Held at the end of session | ${table.sessions.join(' | ')}`,
      ...table.rows.map((row) => `${row.name} | ${row.amounts.join(' | ')}`),
      '',
      ...(table.endings.length ? table.endings : ['No win, lose or end rule has a "when", so the simulation cannot tell how the game ends.']),
    ].join('\n'));
  });

  server.registerTool('forge_run_tests', {
    title: 'Run the tests of a design',
    description: 'Play a design as each of the players in its "tests" and say which expectations hold. The expectations belong to the person: to make a failing test pass, change the rest of the design, and ask before changing the test itself. If there are no tests yet, this returns some that describe how the design plays now.',
    inputSchema: z.strictObject({ name }),
    annotations: readOnly,
  }, async ({ name: designName }) => {
    const design = store.readDesign(designName);
    const problems = findFileProblems(design);
    if (problems.length) return failed(describeFindings({ findings: problems, accepted: [] }));
    if (design.tests?.length) return text(describeTests(design, runTests(design)).join('\n'));
    return text(`No tests yet. These describe how the design plays now. Ask the person what should happen instead, then add them as "tests".\n${writeTests(suggestTests(design))}`);
  });

  server.registerTool('forge_compare_values', {
    title: 'Try several values for one number',
    description: 'Play a design once for each value of one field and put the results side by side. Use it before changing a number. Nothing is saved. The count of tests that hold is a quick look: run forge_run_tests before relying on it.',
    inputSchema: z.strictObject({
      name,
      field: z.string().describe('An id and a field, for example "coin.cap", "walk.gains.ember" or "steps.repeat"'),
      values: z.array(z.unknown()).min(1).max(8).describe('The values to try, for example [20, 40, 80] or [[0, 1], [0, 3]]. Null takes the field away.'),
      sessions: z.number().int().min(1).max(365).optional().describe('How many sessions to play. Leave it out to use the design\'s own length.'),
    }),
    annotations: readOnly,
  }, async ({ name: designName, field, values, sessions }) => {
    const design = store.readDesign(designName);
    const problems = findFileProblems(design);
    if (problems.length) return failed(describeFindings({ findings: problems, accepted: [] }));
    const runs = compareValues(design, field, values, { sessions });
    return text([
      [field, ...values.map((value) => JSON.stringify(value))].join(' | '),
      ...describeComparison(design, runs).map((row) => [row.name, ...row.cells].join(' | ')),
      ...runs.filter((run) => run.problem).map((run) => `${JSON.stringify(run.value)} does not work: ${run.problem}`),
    ].join('\n'));
  });

  server.registerTool('forge_list_conditions', {
    title: 'List conditions and goals of a country',
    description: 'List the 18 starting conditions and 8 goals of the Nationcraft Framework, for a design meant for a whole country, region or city. Use the ids in "nation". Never invent a score: ask the person how they know, and write it in "because".',
    annotations: readOnly,
  }, async () => text([
    'Conditions, scored 1 to 10. The score says how easily a government can carry out change. High is not better.',
    ...nationcraft.variables.map((variable) => `- ${variable.id} (${variable.name}). 1: ${variable.low} 10: ${variable.high}`),
    '', 'Goals, to be ranked:',
    ...nationcraft.goals.map((goal) => `- ${goal.id}: ${goal.plain}`),
    '', nationcraft.credit,
  ].join('\n')));

  server.registerTool('forge_write_report', {
    title: 'Write a design document',
    description: 'Return a design as a readable Markdown document with a diagram of its loops.',
    inputSchema: z.strictObject({ name }),
    annotations: readOnly,
  }, async ({ name: designName }) => text(writeReport(store.readDesign(designName))));

  server.registerTool('forge_explain_check', {
    title: 'Explain a check',
    description: 'Say why a check exists, what to do about it, and where the idea comes from.',
    inputSchema: z.strictObject({ check: z.enum([...explanations.keys()]).describe('The id in square brackets after a finding') }),
    annotations: readOnly,
  }, async ({ check }) => {
    const { title, why, fix, basis } = explanations.get(check);
    return text([title, why, `What to do: ${fix}`, basis && `Where this comes from: ${basis}`].filter(Boolean).join('\n'));
  });
}
