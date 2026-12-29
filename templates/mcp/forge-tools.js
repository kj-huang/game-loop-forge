// The tools that come with the forge. Your own tools go in my-tools.js.

import * as z from 'zod/v4';
import {
  archetypes, cards as builtInCards, checkDesign, describePlay, drives, explanations, forge, phases, schema, writeReport,
} from 'game-loop-forge';

const text = (value) => ({ content: [{ type: 'text', text: value }] });
const failed = (value) => ({ ...text(value), isError: true });
const ids = (items) => items.map((item) => item.id);

const readOnly = { readOnlyHint: true, openWorldHint: false };
const writes = { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false };

const name = z.string().describe('File name of the design without .json, for example "night-market"');
const replace = z.boolean().default(false).describe('Overwrite a design that already has this name');
const driveIds = drives.map((drive) => `${drive.id} (${drive.name})`).join(', ');

function describeFindings({ findings, accepted }) {
  if (!findings.length) return `Nothing to fix${accepted.length ? `, ${accepted.length} accepted on purpose` : ''}. The next step is a playtest with real people.`;
  const lines = findings.map((finding) => `- ${finding.level}: ${finding.message}\n  What to do: ${finding.fix} [${finding.check}]`);
  return `${findings.length} to look at${accepted.length ? `, ${accepted.length} accepted on purpose` : ''}:\n${lines.join('\n')}`
    .replaceAll('docs/format.md', 'forge_describe_format');
}

/** Saves a design, unless the file itself is broken. */
function save(store, designName, design, options) {
  const result = checkDesign(design);
  if (result.findings.some((finding) => finding.group === 'file' && finding.level === 'error')) {
    return failed(`Not saved, because the design cannot be read.\n${describeFindings(result)}`);
  }
  store.writeDesign(designName, design, options);
  return text(`Saved as "${designName}".\n${describeFindings(result)}`);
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
  }, async ({ name: designName }) => text(describeFindings(checkDesign(store.readDesign(designName)))));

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
    const noEnding = design.rules.some((rule) => rule.when)
      ? 'No win, lose or end rule came true.'
      : 'No rule has a "when", so the simulation cannot tell how the game ends.';
    return text([
      `Held at the end of session | ${table.sessions.join(' | ')}`,
      ...table.rows.map((row) => `${row.name} | ${row.amounts.join(' | ')}`),
      '',
      ...(table.endings.length ? table.endings : [noEnding]),
    ].join('\n'));
  });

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
