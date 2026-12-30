// Measures the cycle that brings a player back: something prompts them, they can
// act, the result is not known in advance, and they leave something behind.
// The four parts follow B.J. Fogg's Behavior Model and Nir Eyal's Hook Model.
// The measures and every threshold are this project's own. They are counted from
// the file and the simulated plays, and they do not predict what real players do.

import { isRandomGain, parseStep } from './model.js';

/** A loop's first step should work in at least this share of sessions. */
export const ABLE_ENOUGH = 0.8;
/** A typical player should hold something lasting by the end of this session. */
export const KEPT_BY = 3;

/** The first action a loop asks for. A step with ? can be passed over, so it only counts when nothing else does. */
function openerOf(loop, { actions, loops }, optionalToo = false) {
  for (const step of loop.steps) {
    const { id, optional } = parseStep(step);
    if (optional && !optionalToo) continue;
    const found = actions.get(id) ?? openerOf(loops.get(id), { actions, loops }, optionalToo);
    if (found) return found;
  }
  return optionalToo ? null : openerOf(loop, { actions, loops }, true);
}

/**
 * @returns {{
 *   loops: {id: string, name: string, scale: string, prompt: string | null, opener: string, able: number}[],
 *     one for each loop that is not a step of another. `able` is the share of sessions in which its first step happens.
 *   uncertain: number, the share of all actions carried out whose result is not known in advance
 *   kept: string[], ids of resources that last between sessions and that play can add to
 *   keptFrom: number | null, the first session a typical player ends with more of one of them than they began with
 * }}
 */
export function readHabit(design, model, play) {
  const loops = model.topLoops.map((loop) => {
    const opener = openerOf(loop, model);
    return { id: loop.id, name: loop.name, scale: loop.scale, prompt: loop.prompt?.trim() || null, opener: opener.id, able: play.actions[opener.id].inSessions };
  });

  const done = (action) => play.actions[action.id].perSession;
  const all = design.actions.reduce((sum, action) => sum + done(action), 0);
  const withChance = design.actions.filter((action) => Object.values(action.gains ?? {}).some(isRandomGain)).reduce((sum, action) => sum + done(action), 0);

  const kept = design.resources
    .filter((r) => r.kind !== 'money' && !r.resets && design.actions.some((action) => model.gives(action).has(r.id)))
    .map((r) => r.id);
  const startOf = (id) => Math.min(model.resources.get(id).start ?? 0, model.resources.get(id).cap ?? Infinity);
  const from = Math.min(...kept.map((id) => {
    const session = play.resources[id].findIndex((held) => held.mid > startOf(id));
    return session < 0 ? Infinity : session + 1;
  }));

  return { loops, uncertain: all ? withChance / all : 0, kept, keptFrom: Number.isFinite(from) ? from : null };
}
