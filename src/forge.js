// Builds a first design from a starter loop and the drives you care about.
// Starters and cards of your own can stand next to the built-in ones.

import { readDrives } from './drives.js';
import { validate } from './schema.js';
import { PITCH_TO_WRITE, PLACE_TO_WRITE, archetypes, cards as builtIn, drives, drivesById, phases, schema } from './data.js';

const AIMS = [8, 7, 6];
/** Every nationwide design starts with this rule. */
const VOLUNTARY = {
  id: 'voluntary', type: 'care',
  text: 'Taking part is voluntary. Saying no costs nobody a right, a service or money. Everyone can see what is stored about them and delete it.',
};

const librarySchema = {
  $defs: schema.$defs,
  type: 'object',
  properties: {
    cards: { type: 'array', items: { $ref: '#/$defs/card' } },
    starters: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'name', 'kind', 'goodFor', 'design'],
        properties: {
          id: { type: 'string', minLength: 1 },
          kind: schema.properties.kind,
          design: {
            type: 'object',
            required: ['resources', 'actions', 'loops', 'rules'],
            properties: { resources: schema.properties.resources, actions: schema.properties.actions, loops: schema.properties.loops, rules: schema.properties.rules },
          },
        },
      },
    },
  },
};

/** Explains what is wrong with cards or starters of your own. An empty list means they are fine. */
export function libraryProblems({ cards = [], starters = [] }) {
  return validate({ cards, starters }, librarySchema).map(({ path, message }) => `${path} ${message}`);
}

/**
 * Turns a finished design into a starter for the next one. The resources, actions and loops stay.
 * The journey and the rules that came from cards go, because new cards are chosen each time.
 * What was written about one country goes too, because the next design may be for another.
 */
export function starterFrom(id, design) {
  const { title, kind, pitch, session, lasts, players, resources, actions, loops, ownCards, nation } = design;
  const rules = design.rules.filter((rule) => !rule.from);
  const dropped = new Set(design.rules.filter((rule) => rule.from).map((rule) => rule.id));
  const accept = design.accept?.filter((entry) => !dropped.has(entry.on));
  return { id, name: title, kind, goodFor: pitch.replace(/\.$/, ''), nationwide: Boolean(nation), design: { session, lasts, players, resources, actions, loops, rules, ownCards, accept } };
}

/**
 * @param {{ title: string, starter: string, drives?: string[], pitch?: string, who?: string, minors?: boolean, nation?: string }} brief
 *   `nation` names the country, region or city, for a design that is meant for all of it
 * @param {{ cards?: object[], starters?: object[] }} [own] your own cards and starters. They come before the built-in ones.
 * @returns a complete design file, ready to check and edit
 */
export function forge({ title, starter, drives: wanted = [], pitch, who, minors, nation }, own = {}) {
  const problems = libraryProblems(own);
  if (problems.length) throw new Error(`Your own cards or starters need fixing: ${problems.join('; ')}.`);
  const archetypesById = new Map([...archetypes, ...(own.starters ?? [])].map((item) => [item.id, item]));
  const archetype = archetypesById.get(starter);
  if (!archetype) throw new Error(`There is no starter called "${starter}". Choose one of: ${[...archetypesById.keys()].join(', ')}.`);
  const unknown = wanted.find((id) => !drivesById.has(id));
  if (unknown) throw new Error(`There is no drive called "${unknown}". Choose from: ${[...drivesById.keys()].join(', ')}.`);
  if (new Set(wanted).size !== wanted.length) throw new Error('Name each drive once.');
  if (wanted.length > AIMS.length) throw new Error(`Choose at most ${AIMS.length} drives. A design that pulls every way at once pulls nowhere.`);

  const { session, lasts, players, resources, actions, loops, rules, accept, ownCards = [] } = structuredClone(archetype.design);
  // A card given twice counts once, and the first one wins.
  const cards = [...new Map([...(own.cards ?? []), ...ownCards, ...builtIn].reverse().map((card) => [card.id, card])).values()].reverse();
  const nationwide = Boolean(nation?.trim()) || archetype.nationwide;
  if (nationwide && !rules.some((rule) => rule.id === VOLUNTARY.id)) rules.push(VOLUNTARY);
  const people = { ...players, ...(who && { who }), ...(minors !== undefined && { minors }) };
  const design = {
    format: 1,
    title,
    kind: archetype.kind,
    pitch: pitch || PITCH_TO_WRITE,
    ...(Object.keys(people).length && { players: people }),
    ...(session && { session }),
    ...(lasts && { lasts }),
    drives: {},
    resources,
    actions,
    loops,
    rules,
    journey: Object.fromEntries(phases.map(({ id }) => [id, { cards: [] }])),
    ownCards: cards.filter((card) => !builtIn.includes(card)),
    ...(nationwide && { nation: { place: nation?.trim() || PLACE_TO_WRITE, goals: [], variables: {}, groups: [] } }),
    ...(accept && { accept }),
  };

  // With no wish given, build on what the starter is already good at.
  const { levels } = readDrives(design);
  const chosen = wanted.length ? wanted : drives.map(({ id }) => id).sort((a, b) => levels[b] - levels[a]).slice(0, 2);
  chosen.forEach((id, i) => { design.drives[id] = AIMS[i]; });

  const used = new Set(actions.flatMap((action) => action.cards ?? []));
  const place = (card, phase) => {
    used.add(card.id);
    design.journey[phase].cards.push(card.id);
    rules.push({ id: `card-${card.id}`, type: card.ruleType, text: card.rule, from: card.id });
  };
  const unused = (drive, phase) => cards
    .filter((card) => card.drive === drive && card.phases.includes(phase) && !used.has(card.id))
    .sort((a, b) => Boolean(a.pressure) - Boolean(b.pressure))[0];

  // One card for each phase, taking the chosen drives in turn.
  phases.forEach(({ id: phase }, i) => {
    const turns = chosen.map((_, j) => chosen[(i + j) % chosen.length]);
    const card = turns.map((drive) => unused(drive, phase)).find(Boolean)
      ?? drives.map((drive) => unused(drive.id, phase)).find(Boolean);
    place(card, phase);
  });
  // Then more cards for any chosen drive the design does not show yet.
  for (const drive of chosen) {
    for (const { id: phase } of phases) {
      if (readDrives(design).levels[drive] >= design.drives[drive] / 2) break;
      const card = unused(drive, phase);
      if (card) place(card, phase);
    }
  }

  // The design carries the cards of your own that it uses, so the file works anywhere.
  design.ownCards = design.ownCards.filter((card) => used.has(card.id));
  if (!design.ownCards.length) delete design.ownCards;
  return design;
}
