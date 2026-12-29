#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs, styleText } from 'node:util';
import { writeMcpServer } from '../src/scaffold.js';
import { archetypes, cards, checkDesign, describePlay, drives, explanations, forge, phases, writeReport } from '../src/index.js';

const HELP = `Usage: node bin/forge.js <command>

  new <file>       Answer a few questions and get a first design
  check <file>     Look for problems in a design
  play <file>      Simulate the loops and show the amounts over time
  report <file>    Write the design out as Markdown
  starters         List the starter loops
  cards [drive]    List the mechanic cards, for one drive if you name it
  explain <check>  Say why a check exists and what to do about it
  mcp <folder>     Make a local MCP server of your own, so an AI app can use the forge

Options
  new      --title, --starter, --drives a,b,c, --pitch, --who, --minors, --force
  check    --strict (warnings fail too), --json
  play     --sessions <n> (default: "lasts" in the file, or 30)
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
        who: { type: 'string' }, minors: { type: 'boolean' }, force: { type: 'boolean' },
        strict: { type: 'boolean' }, json: { type: 'boolean' }, sessions: { type: 'string' }, out: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
})();
const [command, target] = positionals;

function readDesign() {
  if (!target) throw new UsageError(`Name the design file: node bin/forge.js ${command} my-game.json`);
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
    if (!target) throw new UsageError('Name the file to create: node bin/forge.js new my-game.json');
    if (existsSync(target) && !options.force) throw new UsageError(`${target} already exists. Add --force to replace it.`);
    const enough = options.title && options.starter;
    if (!enough && !process.stdin.isTTY) throw new UsageError('Give at least --title and --starter, or run this in a terminal to be asked.');
    const brief = enough
      ? { title: options.title, starter: options.starter, pitch: options.pitch, drives: wantedDrives() }
      : await askForBrief();
    let design;
    try {
      design = forge({ ...brief, who: options.who, minors: options.minors });
    } catch (error) {
      throw new UsageError(error.message);
    }
    writeNew(target, `${JSON.stringify(design, null, 2)}\n`);
    console.log(`\nWrote ${target}. The loop already runs. Now make it yours:\n`);
    console.log('  1. Rename the resources and actions until they sound like your game.');
    console.log('  2. Rewrite each "choice". If you cannot name a real trade-off, change the action.');
    console.log(`  3. Run: node bin/forge.js check ${target}\n`);
  },

  check() {
    const result = checkDesign(readDesign());
    if (options.json) console.log(JSON.stringify({ findings: result.findings, accepted: result.accepted }, null, 2));
    else printFindings(result);
    const failing = options.strict ? ['error', 'warning'] : ['error'];
    if (result.findings.some((finding) => failing.includes(finding.level))) process.exitCode = 1;
  },

  play() {
    const sessions = options.sessions && Number(options.sessions);
    if (options.sessions && !(Number.isInteger(sessions) && sessions >= 1 && sessions <= 365)) throw new UsageError('--sessions should be a whole number from 1 to 365.');
    const design = readDesign();
    const result = checkDesign(design, sessions ? { sessions } : {});
    if (!result.play) {
      printFindings(result);
      process.exitCode = 1;
      return;
    }
    const { sessions: marks, rows, endings } = describePlay(design, result.play);
    const width = Math.max(...rows.map((row) => columns(row.name)), 8);
    const line = (label, values) => `${label}${' '.repeat(width - columns(label))}${values.map((value) => String(value).padStart(9)).join('')}`;
    console.log(`Typical amounts at the end of a session, among plays still going, from ${result.play.trials} simulated plays\n`);
    console.log(paint('dim', line('Session', marks)));
    rows.forEach((row) => console.log(line(row.name, row.amounts)));
    console.log(`\n${endings.join('\n')}`);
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

  explain() {
    const check = explanations.get(target);
    if (!check) throw new UsageError(`Name a check: ${[...explanations.keys()].join(', ')}.`);
    console.log(paint('bold', check.title));
    if (check.why) console.log(`\n${check.why}`);
    console.log(`\nWhat to do: ${check.fix}`);
    if (check.basis) console.log(`\nWhere this comes from: ${check.basis}`);
  },

  mcp() {
    if (!target) throw new UsageError('Name the folder to create: node bin/forge.js mcp ../my-forge');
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
