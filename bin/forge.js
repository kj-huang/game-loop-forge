#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs, styleText } from 'node:util';
import { installedFromNpm, writeMcpServer } from '../src/scaffold.js';
import {
  archetypes, cards, checkDesign, compareValues, describeComparison, describePeople, describePerson, describePlay, describeTests, describeTrust, drives, explanations,
  findFileProblems, forge, nationcraft, phases, playPeople, runTests, suggestPeople, suggestTests, writeReport, writeTests,
} from '../src/index.js';

// Run from a clone, the command is this file. Installed from npm, it is the package's name.
const SELF = installedFromNpm() ? 'npx game-loop-forge' : 'node bin/forge.js';

const HELP = `Usage: ${SELF} <command>

  new <file>       Answer a few questions and get a first design
  check <file>     Look for problems in a design
  play <file>      Simulate the loops and show the amounts over time
  test <file>      Play as the different players in "tests" and say what holds
  people <file>    Play as everyone in "people" and put the results side by side
  compare <file> <field> <values...>
                   Try several values for one number: compare my-game.json coin.cap 20 40 80
  report <file>    Write the design out as Markdown
  starters         List the starter loops
  cards [drive]    List the mechanic cards, for one drive if you name it
  nation           List the conditions and goals for a design meant for a whole country
  explain <check>  Say why a check exists and what to do about it
  mcp <folder>     Make a local MCP server of your own, so an AI app can use the forge

Options
  new      --title, --starter, --drives a,b,c, --pitch, --who, --minors, --nation <place>, --force
  check    --strict (warnings fail too), --json
  play     --sessions <n> (default: "lasts" in the file, or 30)
  test     --json
  people   --sessions <n>
  compare  --sessions <n>
  report   --out <file>, --force
  mcp      --force (refresh the forge's files and keep yours)
`;

class UsageError extends Error {}

const paint = (style, text) => styleText(style, text, { stream: process.stdout });
const styles = { error: 'red', warning: 'yellow', question: 'cyan' };

const { values: options, positionals } = (() => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        title: { type: 'string' }, starter: { type: 'string' }, drives: { type: 'string' }, pitch: { type: 'string' },
        who: { type: 'string' }, minors: { type: 'boolean' }, nation: { type: 'string' }, force: { type: 'boolean' },
        strict: { type: 'boolean' }, json: { type: 'boolean' }, sessions: { type: 'string' }, out: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
})();
const [command, target, ...rest] = positionals;

function readDesign() {
  if (!target) throw new UsageError(`Name the design file: ${SELF} ${command} my-game.json`);
  if (command !== 'compare' && rest.length) throw new UsageError(`${command} accepts only one file.`);
  let text;
  try {
    text = readFileSync(target, 'utf8');
  } catch {
    throw new UsageError(`Cannot read ${target}.`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new UsageError(`${target} is not valid JSON: ${error.message}`);
  }
}

function writeNew(path, text) {
  if (existsSync(path) && !options.force) throw new UsageError(`${path} already exists. Add --force to replace it.`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** How many columns a text takes in a terminal. Chinese, Japanese and Korean characters take two. */
const columns = (text) => text.length + (text.match(/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/g) ?? []).length;

const pluralise = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function printFindings({ findings, accepted }) {
  for (const finding of findings) {
    console.log(`${paint(styles[finding.level], finding.level.padEnd(8))} ${finding.message}`);
    console.log(`         ${paint('dim', `${finding.fix} [${finding.check}]`)}\n`);
  }
  const count = (level) => findings.filter((finding) => finding.level === level).length;
  const summary = ['error', 'warning', 'question'].map((level) => pluralise(count(level), level)).join(', ');
  console.log(accepted.length ? `${summary}, ${accepted.length} accepted` : summary);
}

/** The design, once nothing in the file stands in the way of playing it. */
function readPlayable() {
  const design = readDesign();
  const problems = findFileProblems(design);
  if (!problems.length) return design;
  const result = { findings: problems, accepted: [] };
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else printFindings(result);
  process.exitCode = 1;
  return null;
}

function wantedSessions() {
  if (!options.sessions) return undefined;
  const sessions = Number(options.sessions);
  if (!(Number.isInteger(sessions) && sessions >= 1 && sessions <= 365)) throw new UsageError('--sessions should be a whole number from 1 to 365.');
  return sessions;
}

/** Rows of text with the columns lined up. The first row is the head. */
function printTable(rows) {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((row) => columns(row[i]))));
  rows.forEach((row, n) => {
    const line = row.map((text, i) => `${text}${' '.repeat(widths[i] - columns(text))}`).join('   ').trimEnd();
    console.log(n ? line : paint('dim', line));
  });
}

const wantedDrives = () => options.drives?.split(',').map((id) => id.trim());

async function askForBrief() {
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  const choose = async (question, items, line, most = 1) => {
    console.log(`\n${question}`);
    items.forEach((item, i) => console.log(`  ${String(i + 1).padStart(2)}  ${line(item)}`));
    for (;;) {
      const picks = (await ask.question('> ')).split(/[\s,]+/).filter(Boolean).map((n) => items[Number(n) - 1]);
      if (picks.length && picks.length <= most && picks.every(Boolean) && new Set(picks).size === picks.length) return picks.map((item) => item.id);
      console.log(most > 1 ? `Type up to ${most} different numbers from 1 to ${items.length}.` : `Type one number from 1 to ${items.length}.`);
    }
  };
  try {
    const title = options.title ?? ((await ask.question('What is it called? ')).trim() || 'Untitled');
    const pitch = options.pitch ?? (await ask.question('In one sentence: who is the player, and what do they do? ')).trim();
    const starter = options.starter ?? (await choose('Which loop is closest?', archetypes, (a) => `${a.name}. ${a.goodFor}.`))[0];
    const wanted = wantedDrives() ?? await choose('Why should people want to play? Pick up to three, strongest first.', drives, (d) => `${d.name}. ${d.plain}`, 3);
    return { title, pitch, starter, drives: wanted };
  } finally {
    ask.close();
  }
}

const commands = {
  async new() {
    if (!target) throw new UsageError(`Name the file to create: ${SELF} new my-game.json`);
    if (existsSync(target) && !options.force) throw new UsageError(`${target} already exists. Add --force to replace it.`);
    const enough = options.title && options.starter;
    if (!enough && !process.stdin.isTTY) throw new UsageError('Give at least --title and --starter, or run this in a terminal to be asked.');
    const brief = enough
      ? { title: options.title, starter: options.starter, pitch: options.pitch, drives: wantedDrives() }
      : await askForBrief();
    let design;
    try {
      design = forge({ ...brief, who: options.who, minors: options.minors, nation: options.nation });
    } catch (error) {
      throw new UsageError(error.message);
    }
    writeNew(target, `${JSON.stringify(design, null, 2)}\n`);
    console.log(`\nWrote ${target}. The loop already runs. Now make it yours:\n`);
    console.log('  1. Rename the resources and actions until they sound like your game.');
    console.log('  2. Rewrite each "choice". If you cannot name a real trade-off, change the action.');
    console.log(`  3. Run: ${SELF} check ${target}\n`);
  },

  check() {
    const result = checkDesign(readDesign());
    if (options.json) console.log(JSON.stringify({ findings: result.findings, accepted: result.accepted }, null, 2));
    else printFindings(result);
    const failing = options.strict ? ['error', 'warning'] : ['error'];
    if (result.findings.some((finding) => failing.includes(finding.level))) process.exitCode = 1;
  },

  play() {
    const sessions = wantedSessions();
    const design = readPlayable();
    if (!design) return;
    const result = checkDesign(design, { sessions });
    const { sessions: marks, rows, endings } = describePlay(design, result.play);
    const width = Math.max(...rows.map((row) => columns(row.name)), 8);
    const line = (label, values) => `${label}${' '.repeat(width - columns(label))}${values.map((value) => String(value).padStart(9)).join('')}`;
    console.log(`Typical amounts at the end of a session, among plays still going, from ${result.play.trials} simulated plays\n`);
    console.log(paint('dim', line('Session', marks)));
    rows.forEach((row) => console.log(line(row.name, row.amounts)));
    console.log(`\n${endings.join('\n')}`);
  },

  test() {
    const design = readPlayable();
    if (!design) return;
    if (!design.tests?.length && !options.json) {
      console.log('This design has no tests yet. These describe how it plays now. Paste them just before the last } of the file,\nput a comma after the line above them, and change the numbers to what you want.\n');
      console.log(`"tests": ${writeTests(suggestTests(design))}`);
      return;
    }
    const tests = runTests(design);
    if (options.json) console.log(JSON.stringify(tests, null, 2));
    else describeTests(design, tests).forEach((line) => console.log(line.replace(/^FAIL|✗/, (word) => paint('red', word)).replace(/^ok/, (word) => paint('green', word))));
    if (tests.some((test) => !test.passed)) process.exitCode = 1;
  },

  people() {
    const sessions = wantedSessions();
    const design = readPlayable();
    if (!design) return;
    if (!design.people?.length) {
      console.log('This design has no people yet. These are guesses to start from. Paste them just before the last } of the file,\nput a comma after the line above them, and rewrite them until they are the people you have in mind.\n');
      console.log(`"people": ${writeTests(suggestPeople(design))}`);
      return;
    }
    const played = playPeople(design, { sessions });
    printTable(describePeople(design, played));
    console.log();
    design.people.forEach((person) => {
      console.log(`${paint('bold', person.name)} [${person.id}]`);
      if (person.scenario) console.log(`  ${person.scenario}`);
      console.log(`  In the simulation: ${describePerson(design, person).join(', ') || 'follows the loops exactly'}.`);
    });
    console.log(`\n${describeTrust(played)}`);
  },

  compare() {
    const [field, ...texts] = rest;
    if (!field || !texts.length) throw new UsageError(`Name a file, a field and some values: ${SELF} compare my-game.json coin.cap 20 40 80`);
    const sessions = wantedSessions();
    const values = texts.map((text) => {
      try {
        return JSON.parse(text);
      } catch {
        throw new UsageError(`${text} is not a value. Write a number, or a range such as "[1,6]" in quotation marks.`);
      }
    });
    const design = readPlayable();
    if (!design) return;
    let runs;
    try {
      runs = compareValues(design, field, values, { sessions });
    } catch (error) {
      throw new UsageError(error.message);
    }
    const rows = [{ name: field, cells: texts }, ...describeComparison(design, runs)];
    printTable(rows.map((row) => [row.name, ...row.cells]));
    runs.filter((run) => run.problem).forEach((run) => console.log(`\n${field} cannot be ${JSON.stringify(run.value)}. ${run.problem}`));
    if (runs.some((run) => run.problem)) process.exitCode = 1;
  },

  report() {
    const text = writeReport(readDesign());
    if (!options.out) return process.stdout.write(text);
    writeNew(options.out, text);
    console.log(`Wrote ${options.out}`);
  },

  starters() {
    archetypes.forEach((a) => console.log(`${paint('bold', a.id)}\n  ${a.name}. ${a.goodFor}.\n`));
  },

  cards() {
    const chosen = target ? drives.filter((drive) => drive.id === target) : drives;
    if (!chosen.length) throw new UsageError(`There is no drive called "${target}". Choose from: ${drives.map((drive) => drive.id).join(', ')}.`);
    for (const drive of chosen) {
      console.log(paint('bold', `${drive.number}. ${drive.name} (${drive.id})`));
      console.log(`   ${drive.plain}\n`);
      cards.filter((card) => card.drive === drive.id).forEach((card) => {
        const when = card.phases.map((id) => phases.find((phase) => phase.id === id).name).join(', ');
        console.log(`   ${paint('bold', card.id)}  ${paint('dim', when)}\n     ${card.what}\n     Rule: ${card.rule}\n`);
      });
    }
  },

  nation() {
    console.log('For a design meant for a whole country, region or city. Start one with: new my-programme.json --nation "Name of the place"\n');
    console.log(paint('bold', 'Starting conditions, scored from 1 to 10'));
    console.log('The score says how easily a government can carry out change here. High is not better.\n');
    for (const group of nationcraft.groups) {
      console.log(paint('bold', group.name));
      nationcraft.variables.filter((variable) => variable.group === group.id).forEach((variable) => {
        console.log(`  ${paint('bold', variable.id)}  ${variable.name}\n     1   ${variable.low}\n     10  ${variable.high}`);
      });
      console.log();
    }
    console.log(paint('bold', 'Goals, to put in order'));
    nationcraft.goals.forEach((goal) => console.log(`  ${paint('bold', goal.id)}  ${goal.plain}`));
    console.log(`\n${nationcraft.credit} https://yukaichou.com/nationcraft-framework/`);
  },

  explain() {
    const check = explanations.get(target);
    if (!check) throw new UsageError(`Name a check: ${[...explanations.keys()].join(', ')}.`);
    console.log(paint('bold', check.title));
    if (check.why) console.log(`\n${check.why}`);
    console.log(`\nWhat to do: ${check.fix}`);
    if (check.basis) console.log(`\nWhere this comes from: ${check.basis}`);
  },

  mcp() {
    if (!target) throw new UsageError(`Name the folder to create: ${SELF} mcp ../my-forge`);
    if (existsSync(target)) {
      const files = readdirSync(target);
      if (files.length && !files.includes('forge-tools.js')) throw new UsageError(`${target} already has other files in it. Choose a new folder.`);
      if (files.length && !options.force) throw new UsageError(`${target} is already a forge server. Add --force to refresh the forge's files and keep yours.`);
    }
    const { folder, name } = writeMcpServer(target);
    console.log(`\nYour MCP server "${name}" is in ${folder}\n`);
    console.log(`  1. cd "${folder}"`);
    console.log('  2. npm install');
    console.log('  3. npm run try          (lists the tools)');
    console.log('  4. Open README.md there to connect it to your AI app.\n');
  },
};

if (options.help || !command) {
  console.log(HELP);
} else if (!Object.hasOwn(commands, command)) {
  console.error(`There is no command called "${command}".\n\n${HELP}`);
  process.exitCode = 2;
} else {
  try {
    await commands[command]();
  } catch (error) {
    // Ctrl+C and problems with files on disk explain themselves. Anything else is a bug and keeps its stack trace.
    if (!(error instanceof UsageError) && !error.syscall && error.name !== 'AbortError') throw error;
    console.error(error.message);
    process.exitCode = 2;
  }
}
