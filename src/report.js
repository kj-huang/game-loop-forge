// Writes a design out as one Markdown document people can read and argue about.

import { checkDesign } from './check.js';
import { cardsFor, credit, drives, nationcraft, phases } from './data.js';
import { conditionRows, describeAmounts, describeLoop, describeOdds, describePeople, describePerson, describeResult, describeTrust, goalNames, ruleParts, ruleTypes } from './describe.js';
import { playPeople, runTests } from './harness.js';
import { endingsOf } from './model.js';

const cell = (text) => String(text ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');
const bar = (level) => '█'.repeat(Math.round(level)) + '░'.repeat(10 - Math.round(level));
const scaleNames = { moment: 'Moment to moment', session: 'One session', long: 'Long term' };
// Markdown does not see ** next to a bracket or quotation mark when no space separates them, as in Chinese.
const bold = (name) => (/^\p{P}|\p{P}$/u.test(name) ? `<strong>${name}</strong>` : `**${name}**`);

/** A Mermaid diagram of what each action uses and produces. */
export function flowDiagram(design) {
  const label = (text) => `"${text.replaceAll('"', '#quot;')}"`;
  const lines = ['flowchart LR'];
  design.resources.forEach((r) => lines.push(`  r_${r.id}([${label(r.name)}])`));
  design.actions.forEach((a) => {
    lines.push(`  a_${a.id}[${label(a.name)}]`);
    Object.keys(a.costs ?? {}).forEach((id) => lines.push(`  r_${id} --> a_${a.id}`));
    Object.keys(a.needs ?? {}).forEach((id) => lines.push(`  r_${id} -. needed .-> a_${a.id}`));
    Object.entries(a.gains ?? {}).forEach(([id, gain]) => {
      lines.push(`  a_${a.id} --> r_${id}`);
      if (gain.per) lines.push(`  r_${gain.per} -. boosts .-> a_${a.id}`);
    });
    Object.keys(a.risk?.lose ?? {}).forEach((id) => lines.push(`  a_${a.id} -. may cost .-> r_${id}`));
  });
  return lines.join('\n');
}

const findingLine = (finding) => `- **${finding.title}** (\`${finding.check}\`). ${finding.message} ${finding.fix}`;

export function writeReport(design, options) {
  const { findings, accepted, play, reading, habit } = checkDesign(design, options);
  const out = [];
  const add = (...lines) => out.push(...lines, '');

  if (!play) {
    add('# This file cannot be read yet', ...findings.map(findingLine));
    return `${out.join('\n').trim()}\n`;
  }

  add(`# ${design.title}`);
  add(design.pitch);
  const facts = [
    design.players?.who && `**For:** ${design.players.who}`,
    design.players?.min && `**Players:** ${design.players.min}${!design.players.max ? ' or more' : design.players.max !== design.players.min ? ` to ${design.players.max}` : ''}`,
    design.session && `**Session:** ${design.session}`,
  ].filter(Boolean);
  if (facts.length) add(facts.join('  \n'));

  const tests = runTests(design);
  const { nation } = design;
  if (nation) {
    add(`## The place: ${nation.place}`);
    const goals = goalNames(nation);
    if (goals.length) add('### What matters most', '', ...goals.map((name, i) => `${i + 1}. ${name}`));
    const conditions = conditionRows(nation);
    if (conditions.length) {
      add('### Starting conditions');
      add('Scores run from 1 to 10 and say how easily a government can carry out change here. High is not better. Do not add them up.');
      add(table(['Condition', 'Score', 'Which means', 'How we know', 'What the design does'], conditions));
    }
    if (nation.precedent) {
      const { what, alike, differs, source } = nation.precedent;
      add('### Who tried this before', '', what, '', `- **Alike:** ${alike}`, `- **Different:** ${differs}`, ...(source ? [`- **Source:** ${source}`] : []));
    }
    if (nation.groups?.length) {
      add('### Who it has to work for');
      add(table(['Who', 'What could keep them out', 'What the design does', 'Simulated'], nation.groups.map(({ who, barrier, so, test }) => {
        const played = tests.find(({ id }) => id === test);
        return [who, barrier, so, played ? `${played.passed ? 'Holds' : 'Fails'} (\`${test}\`)` : 'Not yet'];
      })));
    }
  }

  add('## Loops');
  add(...design.loops.map((loop) => `- **${loop.name}** (${scaleNames[loop.scale].toLowerCase()}): ${describeLoop(design, loop)}`));
  add('```mermaid', flowDiagram(design), '```');

  add('## Actions');
  for (const action of design.actions) {
    add(`### ${action.name}`);
    add(action.does);
    add(...[
      action.needs && `- **Needs:** ${describeAmounts(design, action.needs)}`,
      action.costs && `- **Costs:** ${describeAmounts(design, action.costs)}`,
      action.gains && `- **Gives:** ${describeAmounts(design, action.gains)}`,
      action.risk && `- **Risk:** ${describeOdds(action.risk.chance)} chance to lose ${describeAmounts(design, action.risk.lose)}`,
      action.choice && `- **Choice:** ${action.choice}`,
      action.feedback && `- **Feedback:** ${action.feedback}`,
    ].filter(Boolean));
  }

  add('## Rules');
  for (const [type, heading] of Object.entries(ruleTypes)) {
    const rules = design.rules.filter((rule) => rule.type === type);
    if (!rules.length) continue;
    add(`### ${heading}`);
    add(...rules.map((rule, i) => `${i + 1}. ${ruleParts(design, rule.text).map((part) => (part.id ? bold(part.name) : part)).join('')}`));
  }

  if (design.journey) {
    add('## The player\'s journey');
    const known = cardsFor(design);
    for (const phase of phases) {
      const { goal, cards = [] } = design.journey[phase.id] ?? {};
      add(`### ${phase.name}`);
      add(goal || `*${phase.ask}*`);
      if (cards.length) add(...cards.map((id) => known.get(id)).map((card) => `- **${card.name}:** ${card.what}`));
    }
  }

  add('## Why people would play');
  add(table(['Core Drive', 'You aim for', 'The design shows', ''], drives.map((drive) => [
    drive.name, design.drives?.[drive.id] ?? '–', reading.levels[drive.id], `\`${bar(reading.levels[drive.id])}\``,
  ])));
  add('The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.');

  add('## Simulated play');
  add(`${play.trials} plays of up to ${play.sessions} sessions each, following the loops exactly as written and never paying real money.`);
  add(table(['Action', 'First done in session', 'Times per session'], design.actions.map((action) => {
    const { reached, first, perSession } = play.actions[action.id];
    return [action.name, reached ? first : 'never', Math.round(perSession * 10) / 10];
  })));
  const endings = endingsOf(design);
  if (endings.length) {
    add(...endings.map((rule) => {
      if (!play.endings[rule.id]) return `- \`${rule.id}\` (${rule.type}) never comes true.`;
      const { share, session, perSession } = play.endings[rule.id];
      return rule.ends === 'session'
        ? `- \`${rule.id}\` (${rule.type}) ends ${Math.round(perSession * 100)}% of sessions.`
        : `- \`${rule.id}\` (${rule.type}) comes true in ${Math.round(share * 100)}% of plays, typically in session ${session}.`;
    }));
  }

  add('## Coming back');
  const share = (part) => `${Math.round(part * 100)}%`;
  const nameOf = (list, id) => list.find((item) => item.id === id).name;
  add(table(['Loop', 'What prompts it', 'First step', 'Sessions in which that step happens'],
    habit.loops.map((loop) => [loop.name, loop.prompt ?? '–', nameOf(design.actions, loop.opener), share(loop.able)])));
  add(
    `- ${share(habit.uncertain)} of the actions carried out have a result that is not known in advance.`,
    habit.keptFrom
      ? `- A typical player ends session ${habit.keptFrom} with more ${habit.kept.map((id) => nameOf(design.resources, id)).join(', ')} than they began with, and keeps it.`
      : '- A typical player never ends a session with more that lasts than they began with.',
  );
  add('A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.');

  if (design.people?.length) {
    const played = playPeople(design);
    const [head, ...rows] = describePeople(design, played);
    add('## Different people');
    add(...design.people.map((person) => {
      const differs = describePerson(design, person);
      return `- ${bold(person.name)}${person.scenario ? `: ${person.scenario}` : ''}${differs.length ? ` In the simulation: ${differs.join(', ')}.` : ''}${person.because ? ` How we know: ${person.because}` : ''}`;
    }));
    add(table(head, rows));
    add(describeTrust(played));
  }

  if (tests.length) {
    add('## Tests');
    for (const { name, passed, results } of tests) {
      add(`### ${name}: ${passed ? 'holds' : 'fails'}`);
      add(...results.map((result) => `- ${result.passed ? '' : '**Fails:** '}${describeResult(design, result)}${result.close ? ' (close call)' : ''}`));
    }
  }

  const levels = { error: 'Must be fixed', warning: 'Probably will not work as written', question: 'Questions to answer' };
  for (const [level, heading] of Object.entries(levels)) {
    const some = findings.filter((finding) => finding.level === level);
    if (some.length) add(`## ${heading}`, '', ...some.map(findingLine));
  }
  if (accepted.length) {
    add('## Decided on purpose', '', ...accepted.map((finding) => `- **${finding.title}** (\`${finding.check}\`${finding.on ? `, ${finding.on}` : ''}). ${finding.because}`));
  }

  add('---', '', `<sub>${credit}${nation ? ` ${nationcraft.credit}` : ''}</sub>`);
  return `${out.join('\n').trim()}\n`;
}
