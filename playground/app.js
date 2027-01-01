import { archetypes, checkDesign, drives, forge, nationcraft, runTests, writeReport } from '../src/index.js';
import { describeAmounts, describeLoop, describeResult, ruleTypes } from '../src/describe.js';
import { buildModel, endingsOf, parseStep } from '../src/model.js';

const STORE = 'game-loop-forge';
const $ = (id) => document.getElementById(id);
const real = (child) => child !== null && child !== undefined && child !== false;

/** Builds an element. Text always goes in as text, never as markup. */
function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else if (key in element && key !== 'style') element[key] = value;
    else element.setAttribute(key, value);
  }
  element.append(...children.flat(Infinity).filter(real));
  return element;
}
function s(tag, attributes = {}, ...children) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  element.append(...children);
  return element;
}
const round = (n) => Math.round(n * 10) / 10;
const percent = (share) => `${Math.round(share * 100)}%`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join(''));

let design;
/** What the checks and the simulated plays say about the design. */
let result;
let play = null;
let model = null;
/** Earlier designs, newest last, for Undo. */
const past = [];
/** True while the file cannot be used. Only the File tab works then. */
let locked = false;
/** Results of the tests, until the design changes. */
let tested = null;
/** Where the person is. `loop` is the loop open in the editor, or null for all loops. */
const ui = { tab: 'loops', loop: null, rings: false, guide: true, played: false, focus: null, notice: '' };
try { ui.guide = localStorage.getItem(`${STORE}-guide`) !== 'hidden'; } catch { /* The guide simply shows. */ }

/** Parts of the page that follow the design while someone types elsewhere. */
let lives = [];
/** An element whose contents are built again after every change, without touching the field in use. */
function live(tag, props, build) {
  const element = h(tag, props);
  const fill = () => element.replaceChildren(...[build()].flat(Infinity).filter(real));
  fill();
  lives.push(fill);
  return element;
}

const scaleNames = { moment: 'Moment to moment', session: 'One session', long: 'Long term' };
const scaleNotes = { moment: 'Seconds to minutes', session: 'One sitting', long: 'Days to months' };
const scaleWords = { moment: 'moment', session: 'session', long: 'long-term' };
const nameOf = (id) => [...design.resources, ...design.actions, ...design.loops].find((thing) => thing.id === id)?.name ?? id;

// ---------------------------------------------------------------- what the loops add up to

/** Loops that have this loop as a step. */
const parentsOf = (loop) => design.loops.filter((other) => other.steps.some((step) => parseStep(step).id === loop.id));
/** The actions a loop names itself, without those of the loops inside it. */
const ownActions = (loop) => loop.steps.map((step) => model.actions.get(parseStep(step).id)).filter(Boolean);
const contains = (loop, id) => loop.steps.some((step) => {
  const inner = model.loops.get(parseStep(step).id);
  return inner && (inner.id === id || contains(inner, id));
});
/** The loop a finding is about, when it names a loop or an action that is a step of one. */
const loopOf = (id) => model.loops.get(id) ?? design.loops.find((loop) => loop.steps.some((step) => parseStep(step).id === id));
const findingsOn = (loop) => {
  const ids = new Set([loop.id, ...ownActions(loop).map((action) => action.id)]);
  return result.findings.filter((finding) => ids.has(finding.on));
};

/**
 * What something takes and gives on average: resource id -> (id of the resource it is multiplied by, or '') -> amount.
 * A range counts as its middle, a chance as its share, and a risk as what it takes on average.
 */
function add(flow, id, per, value) {
  if (!flow.has(id)) flow.set(id, new Map());
  flow.get(id).set(per, (flow.get(id).get(per) ?? 0) + value);
  return flow;
}
const middle = (amount) => (Array.isArray(amount) ? (amount[0] + amount[1]) / 2 : amount);
function actionFlow(action, times = 1, flow = new Map()) {
  const put = (id, amount, sign) => {
    const plain = typeof amount === 'number' || Array.isArray(amount);
    add(flow, id, plain ? '' : amount.per ?? '', sign * times * middle(plain ? amount : amount.amount) * (plain ? 1 : amount.chance ?? 1));
  };
  Object.entries(action.costs ?? {}).forEach(([id, amount]) => put(id, amount, -1));
  Object.entries(action.gains ?? {}).forEach(([id, amount]) => put(id, amount, 1));
  Object.entries(action.risk?.lose ?? {}).forEach(([id, amount]) => put(id, amount, -action.risk.chance));
  return flow;
}
/** One start of a loop: every round of it, with the loops inside unless `own` is set. */
function startFlow(loop, { own = false, times = 1, flow = new Map() } = {}) {
  const rounds = times * (loop.repeat ?? 1);
  for (const step of loop.steps) {
    const { id } = parseStep(step);
    if (model.actions.has(id)) actionFlow(model.actions.get(id), rounds, flow);
    else if (!own) startFlow(model.loops.get(id), { times: rounds, flow });
  }
  return flow;
}
const stepFlow = (step) => {
  const { id } = parseStep(step);
  return model.actions.has(id) ? actionFlow(model.actions.get(id)) : startFlow(model.loops.get(id));
};
/** "−7", "+3.5 per Homes lit" */
function flowParts(entry) {
  return [...(entry ?? [])].filter(([, value]) => Math.abs(value) >= 0.05).map(([per, value]) =>
    h('span', { className: value > 0 ? 'plus' : 'minus' }, `${value > 0 ? '+' : '−'}${round(Math.abs(value))}${per ? ` per ${nameOf(per)}` : ''}`));
}
const flowCell = (entry) => {
  const parts = flowParts(entry);
  return parts.length ? parts.flatMap((part, i) => (i ? [', ', part] : [part])) : '–';
};
const flowChips = (flow) => h('p', { className: 'flow small' },
  [...flow].filter(([, entry]) => flowParts(entry).length).map(([id, entry]) => h('span', {}, `${nameOf(id)} `, flowCell(entry))));

// ---------------------------------------------------------------- pictures

function drawRings() {
  const svg = s('svg', { id: 'rings', viewBox: '-280 -240 560 490', 'aria-hidden': 'true' });
  const rings = ['long', 'session', 'moment']
    .map((scale) => ({ scale, loops: design.loops.filter((loop) => loop.scale === scale) }))
    .filter(({ loops }) => loops.length);
  const seconds = { long: 90, session: 36, moment: 12 };
  const circles = s('g');
  const labels = s('g');
  svg.append(circles, labels);

  rings.forEach(({ scale, loops }, i) => {
    const radius = 210 - i * (rings.length > 2 ? 72 : 95);
    const width = 2 + i * 2;
    const steps = loops.flatMap((loop) => loop.steps.map((step, n) => {
      const { id, optional } = parseStep(step);
      const inner = model.loops.get(id);
      return { name: nameOf(id), times: inner?.repeat > 1 ? ` ×${inner.repeat}` : '', optional, starts: n === 0 };
    }));
    // Leave the top free for the name of the ring, and shift each ring so that labels do not line up.
    const angleAt = (n) => (-90 + 55 + ((n + 0.5) * 250) / steps.length + i * 14) * (Math.PI / 180);

    // Separate loops at the same scale share a ring, with a gap where one ends and the next begins.
    const gap = 13 / radius;
    const gaps = loops.length > 1 ? steps.flatMap(({ starts }, n) => (starts ? [n ? angleAt(n - 0.5) : -Math.PI / 2] : [])) : [];
    if (!gaps.length) circles.append(s('circle', { class: 'ring', r: radius, 'stroke-width': width }));
    gaps.forEach((from, n) => {
      const to = gaps[n + 1] ?? gaps[0] + 2 * Math.PI;
      const point = (angle) => `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
      circles.append(s('path', { class: 'ring', 'stroke-width': width, d: `M${point(from + gap)}A${radius},${radius} 0 ${Number(to - from - 2 * gap > Math.PI)} 1 ${point(to - gap)}` }));
    });
    const token = s('g', { class: 'turning', style: `animation-duration:${seconds[scale]}s` });
    token.append(s('circle', { class: 'token', cx: 0, cy: -radius, r: 8 }));
    circles.append(token);
    labels.append(s('text', { class: 'scale', y: -radius - 15, 'text-anchor': 'middle' }, scaleNames[scale]));

    steps.forEach((step, n) => {
      const x = radius * Math.cos(angleAt(n));
      const y = radius * Math.sin(angleAt(n));
      const name = step.name.length > 22 ? `${step.name.slice(0, 21)}…` : step.name;
      circles.append(s('circle', { class: step.optional ? 'stop optional' : 'stop', cx: x, cy: y, r: 9 }));
      labels.append(s('text', { x, y: y + 28, 'text-anchor': 'middle' }, `${name}${step.times}`));
    });
  });
  return h('figure', { className: 'rings' }, svg, h('figcaption', {}, h('ul', {}, rings.map(({ scale, loops }) => h('li', {}, h('strong', {}, scaleNames[scale]),
    h('ul', {}, loops.map((loop) => h('li', {}, `${loop.name}: ${describeLoop(design, loop)}`))))))));
}

function showTip(event, value, label) {
  const tip = $('tip');
  tip.replaceChildren(h('strong', {}, value), label);
  tip.hidden = false;
  const box = event.currentTarget.getBoundingClientRect();
  const x = event.clientX || box.left + box.width / 2;
  const y = event.clientY || box.top;
  tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8))}px`;
  tip.style.top = `${Math.max(8, y - tip.offsetHeight - 14)}px`;
}
const hideTip = () => { $('tip').hidden = true; };

function drawDrives() {
  const { reading } = result;
  const groups = [['white', 'White Hat', 'Feels good, rarely urgent'], ['middle', 'In between', 'Can go either way'], ['black', 'Black Hat', 'Urgent, tiring on its own']];
  return h('div', { className: 'drives' }, groups.map(([hat, name, note]) => h('div', {},
    h('h3', {}, name), h('div', { className: 'soft small' }, note),
    drives.filter((drive) => drive.hat === hat).map((drive) => {
      const level = reading.levels[drive.id];
      const aim = design.drives?.[drive.id];
      const why = [...new Set(reading.signals.filter((signal) => signal.drive === drive.id).map((signal) => signal.why))];
      const tell = (event) => showTip(event, `${level} of 10${aim ? `, aiming for ${aim}` : ''}`, why.length ? why.join('; ') : `Nothing yet. ${drive.ask}`);
      return h('div', { className: 'drive', tabIndex: 0, onpointermove: tell, onfocus: tell, onpointerleave: hideTip, onblur: hideTip },
        h('span', {}, drive.name, h('strong', {}, String(level))),
        h('div', { className: 'track' },
          h('i', { style: `width:${level * 10}%` }),
          aim ? h('b', { style: `left:${aim * 10}%` }) : null));
    }))));
}

function drawChart(resource) {
  const points = play.resources[resource.id];
  const width = 280;
  const height = 130;
  const [left, right, top, bottom] = [40, 10, 10, 24];
  const most = Math.max(1, ...points.map((point) => point.high));
  const x = (i) => left + (points.length === 1 ? 0 : (i * (width - left - right)) / (points.length - 1));
  const y = (value) => height - bottom - (value / most) * (height - top - bottom);
  const path = (values) => values.map((value, i) => `${i ? 'L' : 'M'}${x(i)},${y(value)}`).join('');
  const back = points.map((point, i) => `L${x(i)},${y(point.low)}`).reverse().join('');
  const cursor = s('line', { class: 'cursor', y1: top, y2: height - bottom, visibility: 'hidden' });
  const last = points.length - 1;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': `${resource.name}: ${round(points[0].mid)} after session 1, ${round(points[last].mid)} after session ${points.length}` },
    s('line', { x1: left, x2: width - right, y1: y(0), y2: y(0) }),
    s('line', { x1: left, x2: width - right, y1: y(most), y2: y(most) }),
    s('text', { x: left - 6, y: y(0), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, '0'),
    s('text', { x: left - 6, y: y(most), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, String(Math.round(most))),
    s('text', { x: left, y: height - 6 }, 'Session 1'),
    s('text', { x: width - right, y: height - 6, 'text-anchor': 'end' }, String(points.length)),
    s('path', { class: 'spread', d: `${path(points.map((point) => point.high))}${back}Z` }),
    s('path', { class: 'mid', d: path(points.map((point) => point.mid)) }),
    cursor,
    s('circle', { cx: x(last), cy: y(points[last].mid), r: 5 }));
  svg.addEventListener('pointermove', (event) => {
    const box = svg.getBoundingClientRect();
    const at = (((event.clientX - box.left) / box.width) * width - left) / (width - left - right);
    const i = Math.max(0, Math.min(last, Math.round(at * last)));
    cursor.setAttribute('x1', x(i));
    cursor.setAttribute('x2', x(i));
    cursor.setAttribute('visibility', 'visible');
    const { low, mid, high } = points[i];
    showTip(event, `${round(mid)} ${resource.name}`, `After session ${i + 1}. Most plays: ${round(low)} to ${round(high)}.`);
  });
  svg.addEventListener('pointerleave', () => { cursor.setAttribute('visibility', 'hidden'); hideTip(); });
  return svg;
}

// ---------------------------------------------------------------- findings

const symbols = { error: '×', warning: '!', question: '?' };
const mark = (level, text = symbols[level]) => h('span', { className: `mark ${level}`, ariaHidden: 'true' }, text);
/** The most serious level among some findings, for the mark beside a name. */
const worst = (findings) => ['error', 'warning', 'question'].find((level) => findings.some((finding) => finding.level === level));

function findingRow(finding, { link = true } = {}) {
  const more = h('div', { className: 'more' });
  const loop = link && !locked && finding.on ? loopOf(finding.on) : null;
  if (loop) more.append(h('button', { type: 'button', className: 'link', onclick: () => go('loops', { loop: loop.id }) }, `Go to the loop “${loop.name}”`));
  if (finding.level !== 'error' && !['unused-accept', 'stock-wording'].includes(finding.check)) {
    const open = h('button', { type: 'button', className: 'link', onclick: () => {
      const reason = h('input', { placeholder: 'Why is this right for your game?', ariaLabel: 'Reason' });
      const accept = () => {
        if (!reason.value.trim()) return reason.focus();
        (design.accept ??= []).push({ check: finding.check, ...(finding.on && { on: finding.on }), because: reason.value.trim() });
        changed({ rebuild: true });
      };
      // While someone composes Chinese or Japanese, Enter confirms a word. It does not mean they are done.
      reason.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) accept(); });
      more.replaceChildren(reason, h('button', { type: 'button', onclick: accept }, 'Accept'));
      reason.focus();
    } }, 'This is on purpose');
    more.append(open);
  }
  return h('li', { className: 'finding' },
    mark(finding.level),
    h('div', {},
      h('p', {}, h('strong', {}, `${finding.level[0].toUpperCase()}${finding.level.slice(1)}: `), finding.message),
      h('p', { className: 'soft' }, finding.fix),
      finding.why || finding.basis ? h('details', { className: 'why' }, h('summary', {}, 'Why it asks'),
        finding.why ? h('p', {}, finding.why) : null, finding.basis ? h('p', { className: 'soft' }, `Where this comes from: ${finding.basis}`) : null) : null,
      more.childNodes.length ? more : null));
}

const verdict = () => {
  const count = (level) => result.findings.filter((finding) => finding.level === level).length;
  const parts = ['error', 'warning', 'question'].filter(count).map((level) => plural(count(level), level));
  return parts.length ? parts.join(', ') : design.tests?.length ? 'Nothing to fix. Now run the tests.' : 'Nothing to fix. Now playtest it with real people.';
};

function findingsBox() {
  const takeBack = ({ check, on }) => {
    design.accept = design.accept.filter((entry) => entry.check !== check || (entry.on && entry.on !== on));
    if (!design.accept.length) delete design.accept;
    changed({ rebuild: true });
  };
  return [
    h('h2', {}, 'What to fix'),
    h('p', { className: 'soft' }, verdict()),
    h('ul', { className: 'findings' }, result.findings.map((finding) => findingRow(finding))),
    result.accepted.length ? h('details', {}, h('summary', {}, `${result.accepted.length} decided on purpose`),
      h('ul', {}, result.accepted.map((finding) => h('li', {}, h('strong', {}, `${finding.title}. `), `${finding.because} `,
        h('button', { type: 'button', className: 'link', ariaLabel: `Take it back: ${finding.title}`, onclick: () => takeBack(finding) }, 'Take it back'))))) : null,
  ];
}

function testsBox() {
  if (!design.tests?.length) {
    return [h('h2', {}, 'How it should play out'),
      h('p', { className: 'soft' }, 'Tests say what should happen for different players, such as someone who skips a step or stops early. This design has none yet. ',
        h('a', { href: 'https://github.com/kj-huang/game-loop-forge/blob/main/docs/simulation.md' }, 'How to write them'), ', then paste them into the File tab.')];
  }
  const lines = (test) => test.results.map((line) => h('li', { className: line.passed ? '' : 'failed' },
    `${line.passed ? '' : 'Not as wanted: '}${describeResult(design, line)}${line.close ? ' (close call)' : ''}`));
  const results = h('ul', { className: 'findings', ariaLive: 'polite' }, (tested ?? []).map((test) => h('li', { className: 'finding' },
    mark(test.passed ? 'done' : 'error', test.passed ? '✓' : '×'),
    h('div', {}, h('p', {}, h('strong', {}, `${test.passed ? 'Holds' : 'Fails'}: `), test.name), h('ul', { className: 'soft small' }, lines(test))))));
  const button = h('button', { type: 'button', 'data-key': 'run-tests', onclick: () => {
    // Long designs take a moment, so say so before the page stops answering.
    button.disabled = true;
    results.replaceChildren(h('li', {}, 'Playing…'));
    setTimeout(() => {
      tested = runTests(design);
      render();
    }, 30);
  } }, tested ? 'Run the tests again' : 'Run the tests');
  return [h('h2', {}, 'How it should play out'),
    h('p', { className: 'soft' }, `${plural(design.tests.length, 'test')} in the file. Each one is played 1,000 times.`), button, results];
}

// ---------------------------------------------------------------- fields

let fieldCount = 0;
const nextId = () => `field-${fieldCount += 1}`;
/** Keys whose text may be emptied. Everything else keeps its last words. */
const optional = ['choice', 'feedback', 'because', 'so', 'barrier', 'prompt'];

function field(label, holder, key, rows = 2, props = {}) {
  const id = nextId();
  const input = rows === 1
    ? h('input', { id, value: holder[key] ?? '', ...props })
    : h('textarea', { id, rows, value: holder[key] ?? '', ...props });
  input.addEventListener('input', () => {
    if (input.value.trim()) holder[key] = input.value;
    else if (optional.includes(key)) delete holder[key];
    else return;
    changed();
  });
  return [h('label', { htmlFor: id }, label), input];
}

const pick = (label, options, value, change, props = {}) => {
  const id = nextId();
  const select = h('select', { id, onchange: () => change(select.value), ...props }, options.map(([key, text]) => h('option', { value: key }, text)));
  select.value = value;
  return [h('label', { htmlFor: id }, label), select];
};

/** A whole number or nothing. `change` gets a number, or undefined when the field is empty. */
function numberField(label, value, change, props = {}) {
  const id = nextId();
  const input = h('input', { id, type: 'number', min: 0, step: 'any', value: value ?? '', ...props });
  input.addEventListener('change', () => {
    const number = input.value === '' ? undefined : Number(input.value);
    if (number !== undefined && !(number >= (props.min ?? 0))) return input.focus();
    change(number);
    changed({ rebuild: true });
  });
  return [h('label', { htmlFor: id }, label), input];
}

function newId(name) {
  const base = (name.toLowerCase().match(/[a-z0-9]+/g) ?? []).join('-').replace(/^[^a-z]+/, '') || 'item';
  const used = new Set([...design.resources, ...design.actions, ...design.loops, ...design.rules].map((thing) => thing.id));
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

// ---------------------------------------------------------------- the Loops tab

function guide() {
  if (!ui.guide) return null;
  return live('section', { className: 'guide', ariaLabel: 'Getting started' }, () => {
    const inLoops = new Set(design.loops.flatMap((loop) => loop.steps.map((step) => parseStep(step).id)));
    const steps = [
      ['Say who plays and why', !String(design.pitch).startsWith('To write:'), 'The pitch is on the Rules tab.', () => go('rules')],
      ['List what the player does', design.actions.length > 1, 'Actions are verbs. Each one costs and gives something.', () => go('pieces')],
      ['Put every action into a loop', design.actions.every((action) => inLoops.has(action.id)), 'Open a loop and add the action as a step.', () => go('loops', { loop: null })],
      ['Add a loop at another scale', new Set(design.loops.map((loop) => loop.scale)).size > 1, 'Most games have one for the moment, one for the sitting and one for the long run.', () => go('loops', { loop: null })],
      ['Let it play and read the findings', ui.played, 'The Play it tab shows what 200 simulated players ran into.', () => go('play')],
    ];
    const done = steps.filter(([, isDone]) => isDone).length;
    const now = steps.findIndex(([, isDone]) => !isDone);
    return [
      h('div', { className: 'row between' }, h('h2', {}, 'Getting started'), h('span', { className: 'soft small' }, `${done} of ${steps.length}`)),
      h('div', { className: 'meter', role: 'presentation' }, h('i', { style: `width:${(done / steps.length) * 100}%` })),
      h('ol', {}, steps.map(([name, isDone, hint, open], i) => h('li', { className: isDone ? 'done' : i === now ? 'now' : '' },
        h('span', { className: 'tick', ariaHidden: 'true' }, isDone ? '✓' : ''),
        h('span', {}, h('button', { type: 'button', className: 'link', onclick: open }, name, h('span', { className: 'hide' }, isDone ? ' (done)' : '')),
          i === now ? h('span', { className: 'soft small block' }, hint) : null)))),
      h('button', { type: 'button', className: 'link soft small', onclick: () => {
        ui.guide = false;
        try { localStorage.setItem(`${STORE}-guide`, 'hidden'); } catch { /* It stays hidden until the page is loaded again. */ }
        render();
      } }, 'Hide this guide'),
    ];
  });
}

function addLoop(scale) {
  if (!design.actions.length) design.actions.push({ id: newId('new-action'), name: 'New action', does: 'Describe what happens.' });
  const loop = { id: newId('new-loop'), name: 'New loop', scale, steps: [design.actions[0].id] };
  design.loops.push(loop);
  ui.focus = 'loop-name';
  ui.tab = 'loops';
  ui.loop = loop.id;
  changed({ rebuild: true });
}

function loopList() {
  return live('nav', { className: 'loop-list', ariaLabel: 'Loops in this design' }, () => [
    h('p', { className: 'cap' }, 'Loops in this design'),
    h('button', { type: 'button', className: `item${ui.loop ? '' : ' on'}`, ariaCurrent: ui.loop ? 'false' : 'page', onclick: () => go('loops', { loop: null }) },
      'All loops', h('span', { className: 'pill' }, String(design.loops.length))),
    Object.keys(scaleNames).filter((scale) => design.loops.some((loop) => loop.scale === scale)).map((scale) => [
      h('p', { className: 'cap sub' }, scaleNames[scale]),
      design.loops.filter((loop) => loop.scale === scale).map((loop) => {
        const level = worst(findingsOn(loop));
        return h('button', { type: 'button', className: `item${ui.loop === loop.id ? ' on' : ''}`, ariaCurrent: ui.loop === loop.id ? 'page' : 'false', onclick: () => go('loops', { loop: loop.id }) },
          h('span', { className: 'ring-icon', ariaHidden: 'true' }), h('span', { className: 'grow' }, loop.name),
          level ? [mark(level), h('span', { className: 'hide' }, `has ${level}s`)] : null);
      }),
    ]),
    h('button', { type: 'button', className: 'ghost', onclick: () => addLoop('session') }, '+ Add a loop'),
  ]);
}

function stepChip(step) {
  const { id, optional: skips } = parseStep(step);
  const inner = model.loops.get(id);
  return h('li', { className: inner ? 'step inner' : 'step' },
    h('span', { className: inner ? 'ring-icon' : 'dot', ariaHidden: 'true' }),
    h('span', { className: 'grow' }, `${nameOf(id)}${inner?.repeat > 1 ? ` ×${inner.repeat}` : ''}`),
    h('i', {}, [inner ? 'loop' : null, skips ? 'if possible' : null].filter(Boolean).join(', ')));
}

function loopCard(loop) {
  const parents = parentsOf(loop);
  const found = findingsOn(loop);
  return h('article', { className: 'loop', onclick: () => go('loops', { loop: loop.id }) },
    h('div', { className: 'row between' },
      h('h3', {}, h('button', { type: 'button', className: 'link' }, loop.name)),
      h('span', { className: 'pill' }, [loop.repeat > 1 ? `×${loop.repeat}` : null, parents.length ? null : 'Starts each session'].filter(Boolean).join(' · ') || 'Once')),
    h('ol', { className: 'steps' }, loop.steps.map(stepChip)),
    parents.length ? h('p', { className: 'soft small' }, 'Runs inside ', h('strong', {}, list(parents.map((parent) => parent.name))))
      : loop.prompt ? h('p', { className: 'soft small' }, h('strong', {}, 'Prompt: '), loop.prompt)
      : h('p', { className: 'soft small' }, 'No prompt written yet.'),
    flowChips(startFlow(loop)),
    found.length ? h('p', { className: 'small row' }, mark(worst(found)), h('span', {}, found[0].message, found.length > 1 ? ` And ${found.length - 1} more.` : '')) : null);
}

function feedTable() {
  const held = (resource) => {
    const points = play.resources[resource.id];
    if (resource.resets) return `Back to ${resource.start ?? 0} every session`;
    return points.length > 1
      ? `${round(points[0].mid)} after session 1, ${round(points.at(-1).mid)} after session ${points.length}`
      : `${round(points[0].mid)} after the session`;
  };
  return h('section', { className: 'panel' },
    h('h3', {}, 'How the loops feed each other'),
    h('p', { className: 'soft small' }, 'What each loop takes and gives every time it starts, on average, counted from its own actions. The last column is what a typical simulated player holds.'),
    h('div', { className: 'scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Resource'), design.loops.map((loop) => h('th', { scope: 'col' }, loop.name)), h('th', { scope: 'col' }, 'A typical player holds'))),
      h('tbody', {}, design.resources.map((resource) => h('tr', {},
        h('th', { scope: 'row' }, resource.name, h('span', { className: 'soft small' }, ` ${resourceKinds[resource.kind].toLowerCase()}`)),
        design.loops.map((loop) => h('td', {}, flowCell(startFlow(loop, { own: true }).get(resource.id)))),
        h('td', {}, held(resource))))))));
}

function overview() {
  return h('div', { className: 'main' },
    h('div', { className: 'row between end' },
      h('div', {}, h('h1', {}, `The loops of ${design.title}`),
        h('p', { className: 'soft' }, 'A design has as many loops as it needs. Small loops run inside bigger ones. Select a loop to change its steps.')),
      h('div', { className: 'seg', role: 'group', ariaLabel: 'How to show the loops' },
        h('button', { type: 'button', ariaPressed: String(!ui.rings), onclick: () => { ui.rings = false; render(); } }, 'By scale'),
        h('button', { type: 'button', ariaPressed: String(ui.rings), onclick: () => { ui.rings = true; render(); } }, 'As rings'))),
    ui.rings ? live('div', {}, drawRings) : live('div', { className: 'lanes' }, () => Object.keys(scaleNames).map((scale) => h('section', { className: 'lane' },
      h('div', {}, h('h2', {}, scaleNames[scale]), h('span', { className: 'soft small' }, scaleNotes[scale])),
      design.loops.filter((loop) => loop.scale === scale).map(loopCard),
      h('button', { type: 'button', className: 'ghost', onclick: () => addLoop(scale) }, `+ Add a ${scaleWords[scale]} loop`)))),
    live('div', {}, feedTable));
}

function removeLoop(loop) {
  const alone = parentsOf(loop).filter((parent) => parent.steps.length === 1);
  if (alone.length) {
    ui.notice = `“${loop.name}” is the only step of “${alone[0].name}”. Give that loop another step first.`;
    return render();
  }
  past.push(structuredClone(design));
  design.loops = design.loops.filter((other) => other !== loop);
  design.loops.forEach((other) => { other.steps = other.steps.filter((step) => parseStep(step).id !== loop.id); });
  if (design.accept) design.accept = design.accept.filter((entry) => entry.on !== loop.id);
  if (design.accept && !design.accept.length) delete design.accept;
  ui.loop = null;
  changed({ rebuild: true });
}

function stepRows(loop) {
  const move = (from, to) => {
    loop.steps.splice(to, 0, ...loop.steps.splice(from, 1));
    // The button that was pressed may now be at an end of the list, where it is switched off.
    const up = to < from ? to > 0 : to === loop.steps.length - 1;
    ui.focus = `step-${to}-${up ? 'up' : 'down'}`;
    changed({ rebuild: true });
  };
  return h('ol', { className: 'step-rows' }, loop.steps.map((step, n) => {
    const { id, optional: skips } = parseStep(step);
    const inner = model.loops.get(id);
    const action = model.actions.get(id);
    const amounts = action ? [['needs', action.needs], ['costs', action.costs], ['gives', action.gains]].filter(([, amount]) => amount)
      .map(([word, amount]) => `${word} ${describeAmounts(design, amount)}`).join('; ') : describeLoop(design, inner);
    const skipId = nextId();
    return h('li', { className: inner ? 'inner' : '' },
      h('span', { className: 'moves' },
        h('button', { type: 'button', className: 'icon', 'data-key': `step-${n}-up`, ariaLabel: `Move “${nameOf(id)}” earlier`, disabled: n === 0, onclick: () => move(n, n - 1) }, '↑'),
        h('button', { type: 'button', className: 'icon', 'data-key': `step-${n}-down`, ariaLabel: `Move “${nameOf(id)}” later`, disabled: n === loop.steps.length - 1, onclick: () => move(n, n + 1) }, '↓')),
      h('span', { className: 'n', ariaHidden: 'true' }, String(n + 1)),
      h('div', { className: 'grow' },
        h('strong', {}, nameOf(id)), ' ', h('span', { className: 'pill' }, inner ? `loop${inner.repeat > 1 ? ` ×${inner.repeat}` : ''}` : 'action'),
        h('div', { className: 'soft small' }, amounts || 'Costs nothing and gives nothing yet.')),
      h('label', { className: 'switch', htmlFor: skipId },
        h('input', { type: 'checkbox', id: skipId, 'data-key': `step-${n}-skip`, checked: skips, onchange: () => {
          loop.steps[n] = skips ? id : `${id}?`;
          changed({ rebuild: true });
        } }), 'Can be skipped'),
      h('button', { type: 'button', className: 'link', onclick: () => (inner ? go('loops', { loop: id }) : go('pieces', { focus: `action-${id}` })) }, 'Open'),
      h('button', { type: 'button', className: 'link', ariaLabel: `Remove “${nameOf(id)}” from this loop`, disabled: loop.steps.length === 1, onclick: () => {
        loop.steps.splice(n, 1);
        changed({ rebuild: true });
      } }, 'Remove'));
  }));
}

function stepAdders(loop) {
  const append = (id) => {
    if (!id) return;
    loop.steps.push(id);
    changed({ rebuild: true });
  };
  const fits = design.loops.filter((other) => other !== loop && !contains(other, loop.id));
  return h('div', { className: 'adders' },
    h('select', { ariaLabel: 'Add an action as a step', 'data-key': 'add-action', onchange: (event) => append(event.target.value) },
      h('option', { value: '' }, '+ Add an action as a step'), design.actions.map((action) => h('option', { value: action.id }, action.name))),
    h('select', { ariaLabel: 'Add another loop as a step', 'data-key': 'add-loop', disabled: !fits.length, onchange: (event) => append(event.target.value) },
      h('option', { value: '' }, '+ Add another loop as a step'), fits.map((other) => h('option', { value: other.id }, other.name))),
    h('button', { type: 'button', className: 'ghost', onclick: () => {
      const action = { id: newId('new-action'), name: 'New action', does: 'Describe what happens.' };
      design.actions.push(action);
      loop.steps.push(action.id);
      ui.tab = 'pieces';
      ui.focus = `action-${action.id}`;
      changed({ rebuild: true });
    } }, '+ Write a new action'));
}

function roundTable(loop) {
  const columns = loop.steps.map((step) => ({ step, flow: stepFlow(step) }));
  const total = startFlow({ ...loop, repeat: 1 });
  const touched = design.resources.filter((resource) => flowParts(total.get(resource.id)).length || columns.some(({ flow }) => flowParts(flow.get(resource.id)).length));
  const header = ({ step }) => {
    const { id } = parseStep(step);
    const inner = model.loops.get(id);
    return `${nameOf(id)}${inner?.repeat > 1 ? ` ×${inner.repeat}` : ''}`;
  };
  return h('section', { className: 'panel' },
    h('div', { className: 'row between' }, h('h3', {}, 'One round of this loop, in numbers'), h('span', { className: 'soft small' }, 'Counted from the steps above')),
    touched.length ? h('div', { className: 'scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Resource'), columns.map((column) => h('th', { scope: 'col' }, header(column))), h('th', { scope: 'col' }, 'One round'))),
      h('tbody', {}, touched.map((resource) => h('tr', {},
        h('th', { scope: 'row' }, resource.name, resource.cap !== undefined ? h('span', { className: 'soft small' }, ` at most ${resource.cap}`) : null),
        columns.map(({ flow }) => h('td', {}, flowCell(flow.get(resource.id)))),
        h('td', { className: 'strong' }, flowCell(total.get(resource.id)))))))) : h('p', { className: 'soft' }, 'No step here costs or gives anything yet.'),
    h('p', { className: 'soft small' }, 'Averages if every step happens. A range counts as its middle, a chance as its share, and a risk as what it takes on average. Caps, and steps the player cannot afford, are left to the simulated plays.',
      loop.repeat > 1 ? ` This loop goes round ${loop.repeat} times each time it starts.` : ''));
}

function loopSide(loop) {
  const found = findingsOn(loop);
  const parents = parentsOf(loop);
  const inside = loop.steps.map((step) => model.loops.get(parseStep(step).id)).filter(Boolean);
  const given = new Set(model.actionsIn(loop).flatMap((action) => [...model.gives(action)]));
  const paysFor = design.loops.filter((other) => other !== loop && !contains(loop, other.id) && !contains(other, loop.id)).map((other) => {
    const shared = [...new Set(model.actionsIn(other).flatMap((action) => [...model.uses(action)]))].filter((id) => given.has(id));
    return shared.length ? `${other.name}, through ${list(shared.map(nameOf))}` : null;
  }).filter(Boolean);
  const habit = result.habit.loops.find((entry) => entry.id === loop.id);
  const row = (label, value) => h('tr', {}, h('th', { scope: 'row' }, label), h('td', {}, value));
  const place = (label, lines, on = false) => (lines.length ? h('div', { className: on ? 'place on' : 'place' }, h('span', { className: 'cap' }, label), lines.map((line) => h('div', {}, line))) : null);
  return [
    h('section', {},
      h('h2', {}, 'Checks on this loop'),
      found.length ? h('ul', { className: 'findings' }, found.map((finding) => findingRow(finding, { link: false })))
        : h('ul', { className: 'findings' }, h('li', { className: 'finding' }, mark('done', '✓'), h('div', {}, h('p', {}, h('strong', {}, 'No finding points at this loop.')),
          h('p', { className: 'soft small' }, `Checked again after every change. The whole design has ${verdict().toLowerCase().startsWith('nothing') ? 'nothing to fix' : verdict()}.`))))),
    h('section', {},
      h('h2', {}, 'Where this loop sits'),
      place('Runs inside', parents.map((parent) => parent.name)),
      place('This loop', [loop.name], true),
      place('Contains', inside.map((inner) => `${inner.name}${inner.repeat > 1 ? ` ×${inner.repeat}` : ''}`)),
      place('Pays for', paysFor),
      !parents.length && !inside.length && !paysFor.length ? h('p', { className: 'soft small' }, 'Nothing it gains is used by another loop, and it is not a step of one.') : null),
    h('section', {},
      h('h2', {}, 'Coming back'),
      habit ? h('table', {}, h('tbody', {},
        row('Has a prompt', habit.prompt ? 'Yes' : 'Not yet'),
        row(`First step, “${nameOf(habit.opener)}”, happens`, `in ${percent(habit.able)} of sessions`),
        row('Result not known in advance', `${percent(result.habit.uncertain)} of all actions`),
        row('Something kept afterwards', result.habit.keptFrom ? `from session ${result.habit.keptFrom}` : 'never')))
        : h('p', { className: 'soft' }, `Started by ${list(parents.map((parent) => `“${parent.name}”`))}, so it needs no prompt of its own.`),
      h('p', { className: 'soft small' }, 'A prompt, a step the player can take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. Counted from the file and the simulated plays. It does not predict that anyone forms a habit.')),
  ];
}

function editor(loop) {
  const top = !parentsOf(loop).length;
  const notice = ui.notice;
  ui.notice = '';
  const scale = h('fieldset', { className: 'seg-field' }, h('legend', {}, 'How long is one round?'),
    h('div', { className: 'seg' }, Object.keys(scaleNames).map((id) => {
      const radio = nextId();
      return h('label', { htmlFor: radio }, h('input', { type: 'radio', name: 'scale', id: radio, 'data-key': `scale-${id}`, checked: loop.scale === id, onchange: () => {
        loop.scale = id;
        changed({ rebuild: true });
      } }), { moment: 'A moment', session: 'One session', long: 'Long term' }[id]);
    })));
  return [
    h('div', { className: 'main' },
      h('p', { className: 'crumbs small' }, h('button', { type: 'button', className: 'link', onclick: () => go('loops', { loop: null }) }, 'All loops'), ' / ', loop.name),
      notice ? h('p', { className: 'notice', role: 'alert' }, notice) : null,
      h('div', { className: 'loop-head' },
        h('div', { className: 'grow' }, field('Name', loop, 'name', 1, { 'data-key': 'loop-name', className: 'big' })),
        scale,
        h('div', { className: 'short' }, numberField('Rounds each time', loop.repeat ?? 1, (value) => {
          if (value > 1) loop.repeat = Math.min(1000, Math.round(value));
          else delete loop.repeat;
        }, { min: 1, max: 1000, step: 1, 'data-key': 'loop-repeat' }))),
      h('section', {},
        h('div', { className: 'row between' }, h('h2', {}, 'Steps, in order'), h('span', { className: 'soft small' }, 'A step the player cannot afford ends the round, unless it can be skipped.')),
        stepRows(loop),
        stepAdders(loop)),
      top ? h('section', {},
        field('What tells the player to start this loop now?', loop, 'prompt', 2, { 'data-key': 'loop-prompt' }),
        h('p', { className: 'soft small' }, 'A message, a time of day, a friend, a feeling. The forge reads only whether it is there.'))
        : h('p', { className: 'soft' }, `This loop is a step of ${list(parentsOf(loop).map((parent) => `“${parent.name}”`))}, which starts it. It needs no prompt of its own.`),
      live('div', {}, () => roundTable(loop)),
      h('p', {}, h('button', { type: 'button', disabled: design.loops.length === 1, onclick: () => removeLoop(loop) }, 'Delete this loop'),
        design.loops.length === 1 ? h('span', { className: 'soft small' }, ' A design needs at least one loop.') : null)),
    live('aside', { className: 'right' }, () => loopSide(loop)),
  ];
}

function drawLoops() {
  const loop = ui.loop ? model.loops.get(ui.loop) : null;
  return [h('aside', { className: 'side' }, guide(), loopList()), loop ? editor(loop) : overview()];
}

// ---------------------------------------------------------------- the Actions and resources tab

const resourceKinds = { spend: 'Earned to be spent', progress: 'Meant to pile up', limit: 'Runs out', money: 'Real money' };
const showRange = (amount) => (Array.isArray(amount) ? `${amount[0]}-${amount[1]}` : String(amount));
/** "3" -> 3, "1-6" or "1 to 6" -> [1, 6], anything else -> null */
function readRange(text) {
  const found = text.trim().match(/^(\d+(?:\.\d+)?)(?:\s*(?:-|–|to)\s*(\d+(?:\.\d+)?))?$/);
  if (!found) return null;
  const [low, high] = [Number(found[1]), found[2] === undefined ? null : Number(found[2])];
  return high === null || high === low ? low : low < high ? [low, high] : null;
}

/** The rows that say what an action costs or gives. Only gains can be a range or have a chance. */
function amountRows(action, key) {
  const gains = key === 'gains';
  const word = gains ? 'gain' : 'cost';
  const entries = Object.entries(action[key] ?? {});
  const others = (id) => design.resources.filter((resource) => resource.id !== id);
  const rows = entries.map(([id, amount]) => {
    const plain = typeof amount === 'number' || Array.isArray(amount);
    const base = `${action.id}-${key}-${id}`;
    const number = h('input', { className: 'short', ariaLabel: `How much ${nameOf(id)}`, 'data-key': `${base}-amount`, value: showRange(plain ? amount : amount.amount), inputMode: gains ? 'text' : 'decimal' });
    const per = h('select', { ariaLabel: 'Multiplied by', 'data-key': `${base}-per` }, h('option', { value: '' }, 'flat'), others(id).map((resource) => h('option', { value: resource.id }, `for each ${resource.name}`)));
    per.value = plain ? '' : amount.per ?? '';
    const chance = gains ? h('input', { className: 'short', type: 'number', min: 0, max: 100, ariaLabel: 'Chance in percent', 'data-key': `${base}-chance`, placeholder: 'always', value: plain || amount.chance === undefined ? '' : round(amount.chance * 100) }) : null;
    const write = () => {
      const value = readRange(number.value);
      const share = chance?.value === '' || !chance ? 1 : Number(chance.value) / 100;
      const wrong = value === null || (!gains && Array.isArray(value)) || !(share >= 0 && share <= 1);
      number.setAttribute('aria-invalid', String(value === null || (!gains && Array.isArray(value))));
      if (wrong) return;
      action[key][id] = per.value || share < 1 ? { amount: value, ...(per.value && { per: per.value }), ...(share < 1 && { chance: share }) } : value;
      changed({ rebuild: true });
    };
    [number, per, chance].filter(Boolean).forEach((input) => input.addEventListener('change', write));
    return h('li', {}, h('strong', {}, nameOf(id)), number, per, chance ? [chance, h('span', { className: 'soft small', ariaHidden: 'true' }, '%')] : null,
      h('button', { type: 'button', className: 'icon', ariaLabel: `Remove this ${word}`, onclick: () => {
        delete action[key][id];
        if (!Object.keys(action[key]).length) delete action[key];
        changed({ rebuild: true });
      } }, '×'));
  });
  const free = design.resources.filter((resource) => !Object.hasOwn(action[key] ?? {}, resource.id));
  return h('div', { className: 'amounts' },
    h('span', { className: 'cap' }, gains ? 'Gives' : 'Costs'),
    rows.length ? h('ul', {}, rows) : null,
    free.length ? h('select', { ariaLabel: `Add a ${word} to ${action.name}`, 'data-key': `${action.id}-${key}-add`, onchange: (event) => {
      if (!event.target.value) return;
      (action[key] ??= {})[event.target.value] = 1;
      ui.focus = `${action.id}-${key}-${event.target.value}-amount`;
      changed({ rebuild: true });
    } }, h('option', { value: '' }, `+ Add a ${word}`), free.map((resource) => h('option', { value: resource.id }, resource.name))) : null);
}

function drawPieces() {
  const resourceCard = (resource) => h('div', { className: 'card piece' },
    field('Name', resource, 'name', 1, { 'data-key': `resource-${resource.id}` }),
    pick('What kind of thing is it?', Object.entries(resourceKinds), resource.kind, (kind) => { resource.kind = kind; changed({ rebuild: true }); }, { 'data-key': `resource-${resource.id}-kind` }),
    h('div', { className: 'pair' },
      h('div', {}, numberField('At the start', resource.start ?? 0, (value) => { if (value) resource.start = value; else delete resource.start; }, { 'data-key': `resource-${resource.id}-start` })),
      h('div', {}, numberField('At most', resource.cap, (value) => { if (value === undefined) delete resource.cap; else resource.cap = value; }, { 'data-key': `resource-${resource.id}-cap`, placeholder: 'no limit' }))),
    h('label', { className: 'check' }, h('input', { type: 'checkbox', checked: Boolean(resource.resets), 'data-key': `resource-${resource.id}-resets`, onchange: (event) => {
      if (event.target.checked) resource.resets = true;
      else delete resource.resets;
      changed({ rebuild: true });
    } }), 'Goes back to the start amount every session'));

  const actionCard = (action) => {
    const usedIn = design.loops.filter((loop) => loop.steps.some((step) => parseStep(step).id === action.id));
    const rest = [['needs', action.needs], ['can lose', action.risk?.lose]].filter(([, amount]) => amount)
      .map(([word, amount]) => `${word} ${describeAmounts(design, amount)}${word === 'can lose' ? ` (${percent(action.risk.chance)} of the time)` : ''}`);
    return h('div', { className: 'card piece wide', id: `action-${action.id}` },
      h('div', { className: 'pair' },
        h('div', {}, field('Action', action, 'name', 1, { 'data-key': `action-${action.id}` }), field('What happens', action, 'does'),
          field('The trade-off, if there is one', action, 'choice', 2), field('How the player can tell it worked', action, 'feedback')),
        h('div', {}, amountRows(action, 'costs'), amountRows(action, 'gains'),
          rest.length ? h('p', { className: 'soft small' }, `Also in the file: ${rest.join('; ')}.`) : null,
          h('p', { className: 'soft small' }, usedIn.length ? ['A step of ', usedIn.flatMap((loop, i) => [i ? ', ' : '', h('button', { type: 'button', className: 'link', onclick: () => go('loops', { loop: loop.id }) }, loop.name)]), '.']
            : 'Not a step of any loop yet. Open a loop and add it.'))));
  };

  return h('div', { className: 'main full' },
    h('section', {},
      h('h1', {}, 'What the rules count'),
      h('p', { className: 'soft' }, 'Resources are everything the loops move: coins, energy, score, trust. Loops feed each other through them.'),
      h('div', { className: 'grid' }, design.resources.map(resourceCard),
        h('button', { type: 'button', className: 'ghost tall', onclick: () => {
          const resource = { id: newId('new-resource'), name: 'New resource', kind: 'spend' };
          design.resources.push(resource);
          ui.focus = `resource-${resource.id}`;
          changed({ rebuild: true });
        } }, '+ Add a resource'))),
    h('section', {},
      h('h1', {}, 'What the player does'),
      h('p', { className: 'soft' }, 'Write an amount as a number, or as a range such as 1-6 for a gain. What an action needs without using up, and what can go wrong, are in the File tab for now.'),
      h('div', { className: 'stack' }, design.actions.map(actionCard),
        h('button', { type: 'button', className: 'ghost', onclick: () => {
          const action = { id: newId('new-action'), name: 'New action', does: 'Describe what happens.' };
          design.actions.push(action);
          ui.focus = `action-${action.id}`;
          changed({ rebuild: true });
        } }, '+ Add an action'))));
}

// ---------------------------------------------------------------- the Rules tab

/** Scores someone took away, with their reasons, in case the score comes back. */
const keptScores = new WeakMap();

/** The part about the country, for designs that have one. */
function nationWords({ nation }) {
  // Arrow keys pass through every option on the way to the right one. Each step starts
  // from the order as it was before, so nothing gets lost along the way.
  let ranked = nation.goals ?? [];
  const goalPicks = [0, 1, 2].map((n) => pick(['What matters most', 'Then', 'Then'][n],
    [['', 'Not decided'], ...nationcraft.goals.map((goal) => [goal.id, `${goal.name}. ${goal.plain}`])], nation.goals?.[n] ?? '', (id) => {
      const next = [...ranked];
      if (id && next.includes(id)) next[next.indexOf(id)] = next[n];
      next[n] = id;
      nation.goals = next.filter(Boolean);
      changed();
      showGoals(n);
    }));
  // The list in use keeps what the person is looking at. It falls in line when they leave it.
  const showGoals = (inUse) => goalPicks.forEach(([, select], i) => { if (i !== inUse) select.value = nation.goals?.[i] ?? ''; });
  goalPicks.forEach(([, select]) => {
    select.addEventListener('focus', () => { ranked = nation.goals ?? []; });
    select.addEventListener('blur', () => showGoals());
  });
  const goals = goalPicks.map((parts) => h('div', {}, parts));
  const scores = [['', 'Not scored'], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)])];
  const variables = nationcraft.variables.map((variable) => {
    const scored = nation.variables?.[variable.id];
    return h('div', {}, pick(variable.name, scores, String(scored?.score ?? ''), (value) => {
      nation.variables ??= {};
      const kept = keptScores.get(nation) ?? {};
      keptScores.set(nation, kept);
      if (scored) kept[variable.id] = scored;
      if (value) nation.variables[variable.id] = { ...kept[variable.id], score: Number(value) };
      else delete nation.variables[variable.id];
      changed({ rebuild: true });
    }, { 'data-key': `condition-${variable.id}` }), h('p', { className: 'soft small' }, `1: ${variable.low} 10: ${variable.high}`),
    scored ? [...field('How you know', scored, 'because'), ...field('What the design does about it', scored, 'so')] : null);
  });
  const opened = document.querySelector('#conditions')?.open;
  return h('section', {}, h('h1', {}, 'The country'),
    h('div', { className: 'grid' }, h('div', {}, field('Which country, region or city?', nation, 'place', 1)), goals),
    h('details', { id: 'conditions', open: opened ?? false }, h('summary', {}, `Starting conditions, ${Object.keys(nation.variables ?? {}).length} of 18 scored`),
      h('p', { className: 'soft' }, 'The score says how easily a government can carry out change here. High is not better. Score the ones that could stop this design.'),
      h('div', { className: 'grid' }, variables)));
}

function drawRules() {
  return h('div', { className: 'main full' },
    h('section', {}, h('h1', {}, 'The pitch'),
      field('In one sentence: who is the player, what do they do, and why do they care?', design, 'pitch', 2, { 'data-key': 'pitch' })),
    design.nation ? nationWords(design) : null,
    h('section', {}, h('h1', {}, 'The rules'),
      h('p', { className: 'soft' }, 'Write rules the way you would read them aloud. {id} in a rule points at a resource or an action, so renaming never leaves a rule behind. What ends the game is set in the File tab.'),
      h('div', { className: 'grid' }, design.rules.map((rule) => h('div', {}, field(ruleTypes[rule.type], rule, 'text', 4, { 'data-key': `rule-${rule.id}` }))),
        h('button', { type: 'button', className: 'ghost tall', onclick: () => {
          const rule = { id: newId('new-rule'), type: 'turn', text: 'Write the rule here.' };
          design.rules.push(rule);
          ui.focus = `rule-${rule.id}`;
          changed({ rebuild: true });
        } }, '+ Add a rule'))));
}

// ---------------------------------------------------------------- the Play it tab

/** The first action a loop asks for, as the report on coming back counts it. */
function openerOf(loop, optionalToo = false) {
  for (const step of loop.steps) {
    const { id, optional: skips } = parseStep(step);
    if (skips && !optionalToo) continue;
    const found = model.actions.get(id) ?? openerOf(model.loops.get(id), optionalToo);
    if (found) return found;
  }
  return optionalToo ? null : openerOf(loop, true);
}

function drawPlay() {
  ui.played = true;
  const single = play.sessions === 1;
  const endings = endingsOf(design);
  const game = endings.find((rule) => rule.ends !== 'session');
  const ending = game && play.endings[game.id];
  const stat = (label, value, note) => h('div', { className: 'card stat' }, h('p', { className: 'cap' }, label), h('p', { className: 'figure' }, value), h('p', { className: 'soft small' }, note));
  const passed = tested?.filter((test) => test.passed).length;
  const order = { moment: 0, session: 1, long: 2 };
  const rows = [...design.loops].sort((a, b) => parentsOf(a).length - parentsOf(b).length || order[a.scale] - order[b.scale]).map((loop) => {
    const parents = parentsOf(loop);
    const opener = openerOf(loop);
    const able = play.actions[opener.id].inSessions;
    return h('tr', {},
      h('th', { scope: 'row' }, h('button', { type: 'button', className: 'link strong', onclick: () => go('loops', { loop: loop.id }) }, loop.name),
        h('div', { className: 'soft small' }, `${scaleNames[loop.scale]}${parents.length ? `, inside ${list(parents.map((parent) => parent.name))}` : ''}`)),
      h('td', { className: parents.length || !loop.prompt ? 'soft' : '' }, parents.length ? `Started by ${list(parents.map((parent) => parent.name))}` : loop.prompt ?? 'No prompt written yet'),
      h('td', {}, opener.name),
      h('td', {}, h('div', { className: 'row' }, h('div', { className: 'meter grow', role: 'presentation' }, h('i', { style: `width:${able * 100}%` })), h('strong', {}, percent(able)))),
      h('td', { className: 'num' }, String(round(play.actions[opener.id].perSession))));
  });
  // What resets every session, or never leaves zero, draws a flat line. The table still lists it.
  const drawn = single ? [] : design.resources.filter((resource) => !resource.resets && play.resources[resource.id].some((point) => point.high > 0));
  const longest = Math.max(...design.resources.map((resource) => play.resources[resource.id].length), 1);
  const marks = [...new Set([0, 0.1, 0.25, 0.5, 0.75, 1].map((share) => Math.round((longest - 1) * share)))];
  const feeds = (resource) => {
    const loops = (way) => design.loops.filter((loop) => ownActions(loop).some((action) => model[way](action).has(resource.id))).map((loop) => loop.name);
    return [loops('gives').length ? `fed by ${list(loops('gives'))}` : null, loops('uses').length ? `used by ${list(loops('uses'))}` : null].filter(Boolean).join(', ');
  };

  return [
    h('div', { className: 'main' },
      h('div', {}, h('h1', {}, 'What happens when someone plays it'),
        h('p', { className: 'soft' }, `${play.trials} simulated plays${single ? ' of one session' : `, up to ${play.sessions} sessions each`}. The simulated player follows the loops exactly, does nothing clever and never pays.`)),
      h('div', { className: 'stats' },
        game ? stat('Ending', ending ? percent(ending.share) : '0%', ending ? `of plays reach “${game.id}”, typically in session ${ending.session}` : `of plays reach “${game.id}”`)
          : stat('Ending', 'None', 'No rule says when the game is over'),
        stat('Stuck', play.stuck ? percent(play.stuck.share) : '0%', play.stuck ? `of plays run out of things to do, typically in session ${play.stuck.session}` : 'of plays run out of things to do'),
        stat('Uncertain results', percent(result.habit.uncertain), 'of the actions carried out have a result not known in advance'),
        stat('Tests', design.tests?.length ? (tested ? `${passed} of ${tested.length}` : String(design.tests.length)) : 'None', design.tests?.length ? (tested ? 'hold, each played 1,000 times' : 'in the file, not run yet') : 'Tests say what should happen for different players')),
      h('section', { className: 'card' },
        h('h2', {}, 'Each loop, session by session'),
        h('p', { className: 'soft small' }, 'The bar shows the share of sessions in which the loop’s first step happens. A loop whose first step the player often cannot afford is a loop they are prompted to start and cannot.'),
        h('div', { className: 'scroll' }, h('table', {},
          h('thead', {}, h('tr', {}, ['Loop', 'What prompts it', 'First step', 'Sessions in which it happens'].map((name) => h('th', { scope: 'col' }, name)), h('th', { scope: 'col', className: 'num' }, 'First step, times a session'))),
          h('tbody', {}, rows)))),
      h('section', {},
        h('div', { className: 'row between' }, h('h2', {}, 'What the player holds, session by session'), single ? null : h('span', { className: 'soft small' }, 'Line: the middle play. Shading: most of the others.')),
        h('div', { className: 'charts' }, drawn.map((resource) => h('div', { className: 'card' }, h('h3', {}, resource.name), h('p', { className: 'soft small' }, feeds(resource)), drawChart(resource)))),
        h('ul', { className: 'endings' }, endings.map((rule) => {
          if (!play.endings[rule.id]) return h('li', {}, `“${rule.id}” never comes true`);
          const { share, session, perSession } = play.endings[rule.id];
          return h('li', {}, rule.ends === 'session'
            ? `“${rule.id}” ends ${percent(perSession)} of sessions`
            : `“${rule.id}” comes true in ${percent(share)} of plays, typically in session ${session}`);
        })),
        h('details', { open: !drawn.length }, h('summary', {}, 'Show the numbers'), h('div', { className: 'scroll' }, h('table', { className: 'numbers' },
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Held after session'), marks.map((i) => h('th', { scope: 'col' }, String(i + 1))))),
          h('tbody', {}, design.resources.map((resource) => h('tr', {}, h('th', { scope: 'row' }, resource.name),
            marks.map((i) => h('td', {}, String(round(play.resources[resource.id][i].mid))))))))))),
      h('section', {},
        h('h2', {}, 'Why people would play'),
        h('p', { className: 'soft' }, 'Bars count what the actions and phases contain. The line marks what you aim for. This shows emphasis. It cannot tell you whether the game is fun.'),
        drawDrives())),
    h('aside', { className: 'right' }, h('section', {}, findingsBox()), h('section', {}, testsBox())),
  ];
}

// ---------------------------------------------------------------- the File tab

const fileBox = h('textarea', { id: 'file', spellcheck: false, ariaLabel: 'Design file', rows: 30 });
let fileProblem = '';

function save(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const fileName = () => (String(design.title).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? ['design']).join('-');
const saveDesign = () => save(`${fileName()}.json`, `${fileBox.value.trimEnd()}\n`, 'application/json');

/** Reads the text of a design. Returns what is wrong with it, or nothing when it can at least be read. */
function parse(text) {
  try {
    const next = JSON.parse(text);
    if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error('a design starts with { and ends with }');
    return { next };
  } catch (error) {
    return { problem: `This cannot be read yet: ${error.message}` };
  }
}

async function openFile(file, tell) {
  const { next, problem } = parse(await file.text());
  if (problem) return tell(problem);
  if (design) past.push(design);
  show(next);
}

function drawFile() {
  const open = h('input', { type: 'file', id: 'open', accept: '.json,application/json', onchange: async () => {
    const [file] = open.files;
    if (file) await openFile(file, (problem) => { fileProblem = problem; changed({ from: 'file' }); });
    open.value = '';
  } });
  return h('div', { className: 'main full' },
    h('h1', {}, 'The file'),
    h('p', { className: 'soft' }, 'Everything in the other tabs comes from this text. Edit it here, or save it and use it with the command line tool. Your design stays in this browser once it has no errors.'),
    h('div', { className: 'row' },
      h('button', { type: 'button', onclick: saveDesign }, 'Save the design'),
      live('span', {}, () => h('button', { type: 'button', disabled: locked, onclick: () => save(`${fileName()}.md`, writeReport(design), 'text/markdown') }, 'Save as a document')),
      h('label', { className: 'button', htmlFor: 'open' }, 'Open a design', open)),
    live('div', {}, () => [
      fileProblem ? h('p', { className: 'problem', role: 'alert' }, fileProblem) : null,
      locked && !fileProblem ? h('ul', { className: 'findings' }, result.findings.map((finding) => findingRow(finding))) : null,
    ]),
    fileBox);
}

let waiting;
fileBox.addEventListener('input', () => {
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    const { next, problem } = parse(fileBox.value);
    fileProblem = problem ?? '';
    if (next) design = next;
    else locked = true;
    changed({ from: 'file' });
  }, 250);
});

// ---------------------------------------------------------------- state

const tabs = [
  ['loops', 'Loops', () => design.loops.length, drawLoops],
  ['pieces', 'Actions and resources', () => design.actions.length + design.resources.length, drawPieces],
  ['rules', 'Rules', () => design.rules.length, drawRules],
  ['play', 'Play it', null, drawPlay],
  ['file', 'File', null, drawFile],
];

/** Remembers the design for the next visit. Browsers can refuse this, and saving the file still works. */
function keep() {
  try {
    localStorage.setItem(STORE, JSON.stringify(design));
  } catch { /* Nothing to do: the page works without it. */ }
}

function recheck(from) {
  if (!(from === 'file' && fileProblem)) {
    result = checkDesign(design);
    ({ play } = result);
  }
  locked = !play || Boolean(from === 'file' && fileProblem);
  model = locked ? null : buildModel(design);
  tested = null;
  if (locked) ui.tab = 'file';
  else {
    keep();
    if (ui.loop && !model.loops.has(ui.loop)) ui.loop = null;
  }
  if (from !== 'file') {
    fileBox.value = JSON.stringify(design, null, 2);
    fileProblem = '';
  }
}

function drawBar() {
  if (document.activeElement !== $('name')) $('name').value = design.title ?? '';
  $('name').disabled = locked;
  $('tabs').replaceChildren(...tabs.map(([id, name, count]) => h('button', {
    type: 'button', role: 'tab', id: `tab-${id}`, ariaSelected: String(ui.tab === id), disabled: locked && id !== 'file', onclick: () => go(id),
  }, name, count && !locked ? h('b', {}, String(count())) : null)));
  $('tab').setAttribute('aria-labelledby', `tab-${ui.tab}`);
  const count = (level) => result.findings.filter((finding) => finding.level === level).length;
  const pills = ['error', 'warning', 'question'].filter(count).map((level) => h('button', { type: 'button', className: `pill ${level}`, onclick: () => go(locked ? 'file' : 'play') }, plural(count(level), level)));
  $('status').replaceChildren(...(fileProblem ? [h('span', { className: 'pill error' }, 'Cannot be read')] : pills.length ? pills : [h('span', { className: 'pill done' }, 'Nothing to fix')]));
  $('undo').hidden = !past.length;
  $('lock-note').hidden = !locked;
}

/** Draws the tab again from the design. Whatever had the keyboard focus gets it back. */
function render() {
  const key = ui.focus ?? document.activeElement?.dataset?.key;
  const select = Boolean(ui.focus);
  ui.focus = null;
  lives = [];
  drawBar();
  const tab = $('tab');
  const [id, , , draw] = tabs.find(([name]) => name === ui.tab);
  tab.className = `tab-${id}`;
  tab.replaceChildren(...[draw()].flat(Infinity).filter(real));
  const target = key && tab.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (target) {
    target.focus();
    if (select && target.select && target.type !== 'button') target.select();
    if (select && target.select) target.scrollIntoView({ block: 'center' });
  }
}

/** Call after the design changed. `rebuild` draws the tab again, which a field being typed in would not survive. */
function changed({ rebuild = false, from } = {}) {
  const before = ui.tab;
  recheck(from);
  if (rebuild || ui.tab !== before) render();
  else {
    drawBar();
    lives.forEach((fill) => fill());
  }
}

function go(tab, more = {}) {
  const moved = tab !== ui.tab || ('loop' in more && more.loop !== ui.loop);
  Object.assign(ui, { tab }, more);
  render();
  if (moved && !more.focus) scrollTo({ top: 0 });
}

/** Opens a design in the workspace. */
function show(next) {
  design = next;
  Object.assign(ui, { tab: 'loops', loop: null, rings: false, notice: '' });
  $('start').hidden = true;
  $('work').hidden = false;
  recheck();
  render();
  scrollTo({ top: 0 });
}

// ---------------------------------------------------------------- the start page

const examples = [
  ['lantern-keepers', 'Lantern Keepers', 'A video game'],
  ['night-market', 'Night Market', 'A board game'],
  ['riverholds', 'Riverholds', 'A real-time strategy game'],
  ['slow-reader', 'Slow Reader', 'A reading app'],
  ['ready-together', 'Ready Together', 'A nationwide programme'],
  ['gem-rush', 'Gem Rush', 'A bad idea on purpose'],
];
/** The drives chosen on the start page, strongest first. */
let wanted = ['creativity', 'unpredictability'];

function drawPicks() {
  $('drive-picks').replaceChildren(...drives.map((drive) => {
    const rank = wanted.indexOf(drive.id);
    return h('button', { type: 'button', className: 'chip', ariaPressed: String(rank >= 0), disabled: rank < 0 && wanted.length === 3, onclick: () => {
      wanted = rank >= 0 ? wanted.filter((id) => id !== drive.id) : [...wanted, drive.id];
      drawPicks();
      $('drive-picks').querySelector(`[data-drive="${drive.id}"]`).focus();
    }, 'data-drive': drive.id }, rank >= 0 ? h('b', {}, `${rank + 1} `) : null, drive.name);
  }));
}

function showStart() {
  $('work').hidden = true;
  $('start').hidden = false;
  $('start-problem').textContent = '';
  const back = $('carry-on');
  back.hidden = !design || locked;
  if (design && !locked) back.replaceChildren(`Your last design, ${design.title}, is still in this browser. `, h('button', { type: 'button', className: 'link', onclick: () => show(design) }, 'Carry on'));
  scrollTo({ top: 0 });
}

function replaceWith(next) {
  if (design && !locked) past.push(design);
  show(next);
}

$('starter').append(...archetypes.map((item) => h('option', { value: item.id }, `${item.name} (${item.goodFor.toLowerCase()})`)));
drawPicks();
$('examples').append(...examples.map(([id, name, kind]) => {
  const loops = h('span', { className: 'pill' });
  const open = async () => replaceWith(await (await fetch(`../examples/${id}.json`)).json());
  // The count is only a hint, so the list works without it.
  fetch(`../examples/${id}.json`).then((response) => response.json()).then((example) => { loops.textContent = plural(example.loops.length, 'loop'); }).catch(() => loops.remove());
  return h('li', {}, h('button', { type: 'button', className: 'example', onclick: open }, h('span', { className: 'grow' }, h('strong', {}, name), h('span', { className: 'soft small block' }, kind)), loops));
}));
$('brief').addEventListener('submit', (event) => {
  event.preventDefault();
  replaceWith(forge({ title: $('title').value.trim() || 'Untitled', starter: $('starter').value, drives: wanted }));
});
$('start-empty').addEventListener('click', () => replaceWith({
  format: 1,
  title: $('title').value.trim() || 'Untitled',
  kind: 'game',
  pitch: 'To write: who is the player, what do they do, and why do they care?',
  resources: [{ id: 'point', name: 'Points', kind: 'progress' }],
  actions: [{ id: 'play', name: 'Do the main thing', does: 'Describe what happens.', gains: { point: 1 } }],
  loops: [{ id: 'main', name: 'Main loop', scale: 'moment', steps: ['play'] }],
  rules: [],
}));
const tellStart = (problem) => { $('start-problem').textContent = problem; };
$('open-start').addEventListener('change', async () => {
  const [file] = $('open-start').files;
  if (file) await openFile(file, tellStart);
  $('open-start').value = '';
});
$('drop').addEventListener('dragover', (event) => { event.preventDefault(); $('drop').classList.add('over'); });
$('drop').addEventListener('dragleave', () => $('drop').classList.remove('over'));
$('drop').addEventListener('drop', (event) => {
  event.preventDefault();
  $('drop').classList.remove('over');
  const [file] = event.dataTransfer.files;
  if (file) openFile(file, tellStart);
});

$('name').addEventListener('input', () => {
  if (locked || !$('name').value.trim()) return;
  design.title = $('name').value;
  changed();
});
$('undo').addEventListener('click', () => show(past.pop()));
$('new').addEventListener('click', showStart);
$('save-json').addEventListener('click', saveDesign);

try {
  design = JSON.parse(localStorage.getItem(STORE));
  if (!design || !checkDesign(design).play) throw new Error('Nothing usable saved');
  show(design);
} catch {
  design = null;
  showStart();
}
