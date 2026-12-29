// Turns a design file into maps and answers structural questions about it.

import { schema } from './data.js';

/** "upgrade?" -> { id: "upgrade", optional: true } */
export const parseStep = (step) => ({ id: step.replace(/\?$/, ''), optional: step.endsWith('?') });

/** Every {id} mentioned in a rule's text. */
export const mentions = (text) => [...text.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1]);

export const isEnding = (rule) => ['win', 'lose', 'end'].includes(rule.type);

/** The rules the simulation watches for. */
export const endingsOf = (design) => design.rules.filter((rule) => rule.when && isEnding(rule));

export const isRandomGain = (gain) =>
  Array.isArray(gain)
    ? gain[0] !== gain[1]
    : typeof gain === 'object' && ((gain.chance ?? 1) < 1 || isRandomGain(gain.amount));

const mostGained = (gain) =>
  typeof gain === 'number' ? gain
  : Array.isArray(gain) ? Math.max(...gain)
  : gain.chance === 0 ? 0
  : mostGained(gain.amount);

const byId = (items) => new Map(items.map((item) => [item.id, item]));

export function buildModel(design) {
  const resources = byId(design.resources);
  const actions = byId(design.actions);
  const loops = byId(design.loops);

  const uses = (action) => new Set([
    ...Object.keys(action.costs ?? {}),
    ...Object.keys(action.needs ?? {}),
    ...Object.values(action.costs ?? {}).map((cost) => cost.per).filter(Boolean),
    ...Object.values(action.gains ?? {}).map((gain) => gain.per).filter(Boolean),
    ...Object.keys(action.risk?.lose ?? {}),
  ]);
  const gives = (action) => new Set(
    Object.entries(action.gains ?? {}).filter(([, gain]) => mostGained(gain) > 0).map(([id]) => id),
  );

  /** Actions in a loop, including those inside loops it contains. */
  const actionsIn = (loop, seen = new Set()) => {
    if (seen.has(loop.id)) return [];
    seen.add(loop.id);
    const found = loop.steps.flatMap((step) => {
      const { id } = parseStep(step);
      return actions.has(id) ? [actions.get(id)] : loops.has(id) ? actionsIn(loops.get(id), seen) : [];
    });
    return [...new Set(found)];
  };

  const nested = new Set(design.loops.flatMap((loop) => loop.steps.map((step) => parseStep(step).id)).filter((id) => loops.has(id)));
  const order = { moment: 0, session: 1, long: 2 };
  const topLoops = design.loops.filter((loop) => !nested.has(loop.id)).sort((a, b) => order[a.scale] - order[b.scale]);

  // An action leads to another when it produces something the other one uses.
  const leadsTo = new Map(design.actions.map((action) => {
    const given = gives(action);
    return [action.id, design.actions.filter((other) => [...uses(other)].some((id) => given.has(id))).map((other) => other.id)];
  }));
  const reaches = (from, to) => {
    const queue = [...leadsTo.get(from)];
    const seen = new Set();
    while (queue.length) {
      const id = queue.pop();
      if (id === to) return true;
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push(...leadsTo.get(id));
    }
    return false;
  };

  return { design, resources, actions, loops, topLoops, nested, uses, gives, actionsIn, reaches };
}

const isFieldName = (name) => /^[a-zA-Z][a-zA-Z0-9-]*$/.test(name);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Returns a copy with some fields changed: { "coin.cap": 40, "walk.gains.ember": [0, 3] }.
 * A field starts with the id of a resource, action, loop or rule. Null takes the field away.
 */
export function changeDesign(design, change) {
  const next = structuredClone(design);
  for (const [path, value] of Object.entries(change)) {
    const [id, ...fields] = path.split('.');
    if (!fields.length || !fields.every(isFieldName)) throw new Error(`"${path}" should be an id and a field, such as "coin.cap".`);
    if (fields.join() === 'id') throw new Error(`"${path}" would change an id, and other parts of the design point at it. Name another field, such as "coin.cap".`);
    const kind = ['resources', 'actions', 'loops', 'rules'].find((list) => next[list].some((item) => item.id === id));
    let holder = next[kind]?.find((item) => item.id === id);
    if (!holder) throw new Error(`"${path}" starts with "${id}", and there is no resource, action, loop or rule with that id.`);
    const last = fields.pop();
    const known = !fields.length && Object.hasOwn(schema.properties[kind].items.properties, last);
    for (const field of fields) {
      if (!(Object.hasOwn(holder, field) && isObject(holder[field]))) holder[field] = {};
      holder = holder[field];
    }
    if (value === null && !known && !Object.hasOwn(holder, last)) throw new Error(`"${path}" is not in the design, so it cannot be taken away.`);
    if (value === null) delete holder[last];
    else holder[last] = structuredClone(value);
  }
  return next;
}

/** The first loop that contains itself, as a list of ids, or null. */
export function findNestingCycle(design) {
  const loops = byId(design.loops);
  const visit = (id, trail) => {
    if (trail.includes(id)) return [...trail.slice(trail.indexOf(id)), id];
    for (const step of loops.get(id).steps) {
      const next = parseStep(step).id;
      if (!loops.has(next)) continue;
      const cycle = visit(next, [...trail, id]);
      if (cycle) return cycle;
    }
    return null;
  };
  for (const id of loops.keys()) {
    const cycle = visit(id, []);
    if (cycle) return cycle;
  }
  return null;
}
