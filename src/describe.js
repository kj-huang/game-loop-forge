// Puts the numbers and ids of a design file into words.

import { mentions, parseStep } from './model.js';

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

/** A simulation as a small table: what a typical player holds at a few points, and how it ends. */
export function describePlay(design, play) {
  const played = Math.max(1, ...design.resources.map((resource) => play.resources[resource.id].length));
  const marks = [...new Set([0, 0.1, 0.25, 0.5, 0.75, 1].map((share) => Math.round((played - 1) * share)))];
  return {
    sessions: marks.map((i) => i + 1),
    rows: design.resources.map(({ id, name }) => ({ name, amounts: marks.map((i) => round(play.resources[id][i]?.mid ?? 0)) })),
    endings: design.rules.filter((rule) => play.endings[rule.id]).map((rule) => {
      const { share, session, perSession } = play.endings[rule.id];
      return rule.ends === 'session'
        ? `${rule.type} "${rule.id}": ends ${Math.round(perSession * 100)}% of sessions`
        : `${rule.type} "${rule.id}": ${Math.round(share * 100)}% of plays, typically in session ${session}`;
    }),
  };
}
