// Turns a design file into maps and answers structural questions about it.

/** "upgrade?" -> { id: "upgrade", optional: true } */
export const parseStep = (step) => ({ id: step.replace(/\?$/, ''), optional: step.endsWith('?') });

/** Every {id} mentioned in a rule's text. */
export const mentions = (text) => [...text.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1]);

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
