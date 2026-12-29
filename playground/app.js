import { archetypes, checkDesign, drives, forge, nationcraft, runTests, writeReport } from '../src/index.js';
import { describeAmounts, describeLoop, describeResult, ruleTypes } from '../src/describe.js';
import { endingsOf, parseStep } from '../src/model.js';

const STORE = 'game-loop-forge';
const $ = (id) => document.getElementById(id);

/** Builds an element. Text always goes in as text, never as markup. */
function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else if (key in element && key !== 'style') element[key] = value;
    else element.setAttribute(key, value);
  }
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}
function s(tag, attributes = {}, ...children) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  element.append(...children);
  return element;
}
const round = (n) => Math.round(n * 10) / 10;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

let design;
let play = null;
/** Earlier designs, newest last, for Undo. */
const past = [];
/** What the design was called before anyone typed in the Name field again. */
let named;
/** True while the file cannot be used. Edits elsewhere would replace what is being typed there. */
let locked = false;

// ---------------------------------------------------------------- pictures

const scaleNames = { long: 'Long term', session: 'One session', moment: 'Moment to moment' };

function drawRings() {
  const svg = $('rings');
  const rings = Object.keys(scaleNames)
    .map((scale) => ({ scale, loops: design.loops.filter((loop) => loop.scale === scale) }))
    .filter(({ loops }) => loops.length);
  const seconds = { long: 90, session: 36, moment: 12 };
  svg.setAttribute('viewBox', '-280 -240 560 490');
  const circles = s('g');
  const labels = s('g');
  svg.replaceChildren(circles, labels);

  rings.forEach(({ scale, loops }, i) => {
    const radius = 210 - i * (rings.length > 2 ? 72 : 95);
    const width = 2 + i * 2;
    const steps = loops.flatMap((loop) => loop.steps.map((step, n) => {
      const { id, optional } = parseStep(step);
      const action = design.actions.find((item) => item.id === id);
      const inner = design.loops.find((item) => item.id === id);
      return { name: (action ?? inner).name, times: inner?.repeat > 1 ? ` ×${inner.repeat}` : '', optional, starts: n === 0 };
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
      circles.append(s('circle', { cx: x, cy: y, r: 9, fill: step.optional ? 'var(--ember)' : '#fff', stroke: '#fff', 'stroke-width': 3 }));
      labels.append(s('text', { x, y: y + 28, 'text-anchor': 'middle' }, `${name}${step.times}`));
    });
  });
  $('rings-text').replaceChildren(...rings.map(({ scale, loops }) => h('li', {}, h('strong', {}, scaleNames[scale]),
    h('ul', {}, loops.map((loop) => h('li', {}, `${loop.name}: ${describeLoop(design, loop)}`))))));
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

function drawDrives(reading) {
  const groups = [['white', 'White Hat', 'Feels good, rarely urgent'], ['middle', 'In between', 'Can go either way'], ['black', 'Black Hat', 'Urgent, tiring on its own']];
  $('drives').replaceChildren(...groups.map(([hat, name, note]) => h('div', {},
    h('h3', {}, name), h('div', { className: 'note' }, note),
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

function drawPlay() {
  const single = play.sessions === 1;
  // What resets every session, or never leaves zero, draws a flat line. The table still lists it.
  const drawn = single ? [] : design.resources.filter((resource) => !resource.resets && play.resources[resource.id].some((point) => point.high > 0));
  $('play-note').textContent = `${play.trials} simulated plays${single ? ' of one session' : `, up to ${play.sessions} sessions each`}. The simulated player follows the loops exactly, does nothing clever and never pays.${single ? '' : ' Lines show the middle play, shading shows most of the others.'}`;
  $('charts').replaceChildren(...drawn.map((resource) => h('div', {}, h('h3', {}, resource.name), drawChart(resource))));
  $('endings').replaceChildren(...endingsOf(design).map((rule) => {
    if (!play.endings[rule.id]) return h('li', {}, `“${rule.id}” never comes true`);
    const { share, session, perSession } = play.endings[rule.id];
    return h('li', {}, rule.ends === 'session'
      ? `“${rule.id}” ends ${Math.round(perSession * 100)}% of sessions`
      : `“${rule.id}” comes true in ${Math.round(share * 100)}% of plays, typically in session ${session}`);
  }));

  const longest = Math.max(...design.resources.map((resource) => play.resources[resource.id].length), 1);
  const marks = [...new Set([0, 0.1, 0.25, 0.5, 0.75, 1].map((share) => Math.round((longest - 1) * share)))];
  $('numbers').replaceChildren(
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Held after session'), marks.map((i) => h('th', { scope: 'col' }, String(i + 1))))),
    h('tbody', {}, design.resources.map((resource) => h('tr', {}, h('th', { scope: 'row' }, resource.name),
      marks.map((i) => h('td', {}, String(round(play.resources[resource.id][i].mid))))))));
  if (!drawn.length) $('numbers').closest('details').open = true;
}

// ---------------------------------------------------------------- findings

function findingRow(finding) {
  const symbols = { error: '×', warning: '!', question: '?' };
  const more = h('div', { className: 'more' });
  if (finding.level !== 'error' && !['unused-accept', 'stock-wording'].includes(finding.check)) {
    const open = h('button', { type: 'button', className: 'link', onclick: () => {
      const reason = h('input', { placeholder: 'Why is this right for your game?', ariaLabel: 'Reason' });
      const accept = () => {
        if (!reason.value.trim()) return reason.focus();
        (design.accept ??= []).push({ check: finding.check, ...(finding.on && { on: finding.on }), because: reason.value.trim() });
        refresh();
        $('verdict').focus();
      };
      // While someone composes Chinese or Japanese, Enter confirms a word. It does not mean they are done.
      reason.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) accept(); });
      more.replaceChildren(reason, h('button', { type: 'button', onclick: accept }, 'Accept'));
      reason.focus();
    } }, 'This is on purpose');
    more.append(open);
  }
  return h('li', {},
    h('span', { className: `mark ${finding.level}`, ariaHidden: 'true' }, symbols[finding.level]),
    h('div', {}, h('p', {}, h('strong', {}, `${finding.level[0].toUpperCase()}${finding.level.slice(1)}: `), finding.message), h('p', { className: 'fix' }, finding.fix)),
    more.childNodes.length ? more : null);
}

function showFindings({ findings, accepted }) {
  const count = (level) => findings.filter((finding) => finding.level === level).length;
  const parts = ['error', 'warning', 'question'].filter(count).map((level) => plural(count(level), level));
  $('verdict').textContent = parts.length ? parts.join(', ')
    : design.tests?.length ? 'Nothing to fix. Now run the tests.' : 'Nothing to fix. Now playtest it with real people.';
  $('findings').replaceChildren(...findings.map(findingRow));
  const box = $('accepted');
  box.hidden = !accepted.length;
  box.querySelector('summary').textContent = `${accepted.length} decided on purpose`;
  const takeBack = ({ check, on }) => {
    design.accept = design.accept.filter((entry) => entry.check !== check || (entry.on && entry.on !== on));
    if (!design.accept.length) delete design.accept;
    refresh();
    $('verdict').focus();
  };
  box.querySelector('ul').replaceChildren(...accepted.map((finding) => h('li', {}, h('strong', {}, `${finding.title}. `), `${finding.because} `,
    h('button', { type: 'button', className: 'link', ariaLabel: `Take it back: ${finding.title}`, onclick: () => takeBack(finding) }, 'Take it back'))));
}

function showTests() {
  const hadFocus = document.activeElement === $('run-tests');
  // Long designs take a moment, so say so before the page stops answering.
  $('run-tests').disabled = true;
  $('test-results').replaceChildren(h('li', {}, h('span', {}), 'Playing…'));
  setTimeout(() => {
    if (design.tests?.length && !locked) showResults();
    $('run-tests').disabled = locked;
    // A disabled button loses the keyboard focus. Give it back, unless the person has moved on.
    if (hadFocus && document.activeElement === document.body) $('run-tests').focus();
  }, 30);
}

function showResults() {
  const lines = (test) => test.results.map((result) => h('li', { className: result.passed ? '' : 'failed' },
    `${result.passed ? '' : 'Not as wanted: '}${describeResult(design, result)}${result.close ? ' (close call)' : ''}`));
  $('test-results').replaceChildren(...runTests(design).map((test) => h('li', {},
    h('span', { className: `mark ${test.passed ? 'question' : 'error'}`, ariaHidden: 'true' }, test.passed ? '✓' : '×'),
    h('div', {}, h('p', {}, h('strong', {}, `${test.passed ? 'Holds' : 'Fails'}: `), test.name), h('ul', {}, lines(test))))));
}

// ---------------------------------------------------------------- editing

function field(label, holder, key, rows = 2) {
  const id = `word-${field.next = (field.next ?? 0) + 1}`;
  const input = rows === 1
    ? h('input', { id, value: holder[key] ?? '' })
    : h('textarea', { id, rows, value: holder[key] ?? '' });
  input.addEventListener('input', () => {
    if (input.value.trim()) holder[key] = input.value;
    else if (['choice', 'feedback', 'because', 'so', 'barrier'].includes(key)) delete holder[key];
    else return;
    refresh({ words: false });
  });
  return [h('label', { htmlFor: id }, label), input];
}

const pick = (label, options, value, change) => {
  const id = `word-${field.next = (field.next ?? 0) + 1}`;
  const select = h('select', { id, onchange: () => change(select.value) }, options.map(([key, text]) => h('option', { value: key }, text)));
  select.value = value;
  return [h('label', { htmlFor: id }, label), select];
};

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
      refresh({ words: false });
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
    return h('div', { 'data-keep': variable.id }, pick(variable.name, scores, String(scored?.score ?? ''), (value) => {
      nation.variables ??= {};
      const kept = keptScores.get(nation) ?? {};
      keptScores.set(nation, kept);
      if (scored) kept[variable.id] = scored;
      if (value) nation.variables[variable.id] = { ...kept[variable.id], score: Number(value) };
      else delete nation.variables[variable.id];
      refresh();
      document.querySelector(`[data-keep="${variable.id}"] select`).focus();
    }), h('p', { className: 'numbers' }, `1: ${variable.low} 10: ${variable.high}`),
    scored ? [...field('How you know', scored, 'because'), ...field('What the design does about it', scored, 'so')] : null);
  });
  const opened = document.querySelector('#conditions')?.open;
  return h('div', {}, h('h3', {}, 'The country'),
    h('div', { className: 'grid' }, h('div', {}, field('Which country, region or city?', nation, 'place', 1)), goals),
    h('details', { id: 'conditions', open: opened ?? false }, h('summary', {}, `Starting conditions, ${Object.keys(nation.variables ?? {}).length} of 18 scored`),
      h('p', { className: 'note' }, 'The score says how easily a government can carry out change here. High is not better. Score the ones that could stop this design.'),
      h('div', { className: 'grid' }, variables)));
}

/** Rewrites the lines about amounts, which mention names that may just have changed. */
let showAmounts = () => {};
/** The design that the form is showing. */
let inWords;

function showWords() {
  inWords = design;
  const lines = design.actions.map((action) => [action, h('p', { className: 'numbers' })]);
  showAmounts = () => lines.forEach(([action, line]) => {
    const amounts = [['needs', action.needs], ['costs', action.costs], ['gives', action.gains]].filter(([, amount]) => amount);
    line.hidden = !amounts.length;
    line.textContent = `Now: ${amounts.map(([word, amount]) => `${word} ${describeAmounts(design, amount)}`).join('; ')}`;
  });
  showAmounts();
  $('words').replaceChildren(
    h('div', {}, field('In one sentence: who is the player, what do they do, and why do they care?', design, 'pitch')),
    ...(design.nation ? [nationWords(design)] : []),
    h('div', {}, h('h3', {}, 'What the rules count'), h('div', { className: 'grid' }, design.resources.map((resource) => h('div', {}, field(ruleKind[resource.kind], resource, 'name', 1))))),
    h('div', {}, h('h3', {}, 'What the player does'), h('div', { className: 'grid' }, lines.map(([action, line]) => h('div', {},
      field('Action', action, 'name', 1), field('What happens', action, 'does'),
      field('The trade-off, if there is one', action, 'choice', 3), field('How the player can tell it worked', action, 'feedback'), line)))),
    h('div', {}, h('h3', {}, 'The rules'), h('div', { className: 'grid' }, design.rules.map((rule) => h('div', {}, field(ruleTypes[rule.type], rule, 'text', 4))))),
  );
}
const ruleKind = { spend: 'Earned to be spent', progress: 'Meant to pile up', limit: 'Runs out', money: 'Real money' };

// ---------------------------------------------------------------- state

/**
 * Holds everything that needs a working design until there is one again. The form stays open
 * when the mistake was made in it, because that is where it can be corrected.
 */
function lock(value, words = value) {
  locked = value;
  $('words').inert = words;
  $('words').classList.toggle('stale', words);
  document.querySelectorAll('#findings .more, #accepted button').forEach((element) => { element.inert = locked; });
  $('run-tests').disabled = locked;
  ['results', 'rings', 'rings-text'].forEach((id) => $(id).classList.toggle('stale', locked));
  $('save-report').disabled = locked;
}

/** Remembers the design for the next visit. Browsers can refuse this, and saving the file still works. */
function keep() {
  try {
    localStorage.setItem(STORE, JSON.stringify(design));
  } catch { /* Nothing to do: the page works without it. */ }
}

function refresh({ words = true, file = true } = {}) {
  const result = checkDesign(design);
  ({ play } = result);
  showFindings(result);
  $('tests').hidden = !design.tests?.length;
  $('test-results').replaceChildren();
  if (play) {
    drawRings();
    drawDrives(result.reading);
    drawPlay();
    if (words) showWords();
    else showAmounts();
    $('title').value = design.title;
    named = design.title;
    keep();
  }
  if (file) {
    $('file').value = JSON.stringify(design, null, 2);
    $('file-problem').textContent = '';
  }
  lock(!play, !play && inWords !== design);
}

/** Keeps the current design for Undo, with the text of the file when that could not be read. */
function remember(current = design) {
  past.push({ design: current, unread: $('file-problem').textContent && $('file').value });
  $('undo').hidden = false;
}

function showAims() {
  const aims = Object.entries(design.drives ?? {}).sort(([, a], [, b]) => b - a).map(([id]) => id);
  if (aims.length) [1, 2, 3].forEach((n) => { $(`drive-${n}`).value = aims[n - 1] ?? ''; });
}

function show(next) {
  design = next;
  refresh();
  showAims();
}

function readBrief() {
  const chosen = [1, 2, 3].map((n) => $(`drive-${n}`).value).filter(Boolean);
  return { title: $('title').value.trim() || 'Untitled', starter: $('starter').value, drives: [...new Set(chosen)] };
}

function openText(text) {
  let next;
  try {
    next = JSON.parse(text);
    if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error('a design starts with { and ends with }');
  } catch (error) {
    $('file-problem').textContent = `This cannot be read yet: ${error.message}`;
    return false;
  }
  $('file-problem').textContent = '';
  design = next;
  refresh({ file: false });
  return true;
}

function readFile() {
  if (!openText($('file').value)) lock(true);
}

function save(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const fileName = () => (String(design.title).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? ['design']).join('-');

$('starter').append(...archetypes.map((item) => h('option', { value: item.id }, `${item.name} (${item.goodFor.toLowerCase()})`)));
[1, 2, 3].forEach((n) => $(`drive-${n}`).append(
  ...(n > 1 ? [h('option', { value: '' }, 'None')] : []),
  ...drives.map((drive) => h('option', { value: drive.id }, drive.name))));
$('drive-1').value = 'creativity';
$('drive-2').value = 'unpredictability';

$('brief').addEventListener('submit', (event) => {
  event.preventDefault();
  // The name at the top now belongs to the new design, so the old one gets its own name back.
  remember({ ...design, title: named });
  show(forge(readBrief()));
});
$('title').addEventListener('input', () => {
  if (locked || !$('title').value.trim()) return;
  design.title = $('title').value;
  $('file').value = JSON.stringify(design, null, 2);
  keep();
});
$('run-tests').addEventListener('click', showTests);
$('undo').addEventListener('click', () => {
  const { design: before, unread } = past.pop();
  $('undo').hidden = !past.length;
  show(before);
  if (unread) {
    $('file').value = unread;
    readFile();
  }
  if (!past.length) $('title').focus();
});
$('open-example').addEventListener('click', async () => {
  const response = await fetch(`../examples/${$('example').value}.json`);
  const example = await response.json();
  remember();
  show(example);
});
let waiting;
$('file').addEventListener('input', () => {
  clearTimeout(waiting);
  waiting = setTimeout(readFile, 250);
});
$('open').addEventListener('change', async () => {
  const [file] = $('open').files;
  if (!file) return;
  const text = await file.text();
  $('open').value = '';
  const before = design;
  const unread = $('file-problem').textContent && $('file').value;
  if (!openText(text)) return;
  past.push({ design: before, unread });
  $('undo').hidden = false;
  $('file').value = JSON.stringify(design, null, 2);
  showAims();
});
$('save-json').addEventListener('click', () => save(`${fileName()}.json`, `${$('file').value.trimEnd()}\n`, 'application/json'));
$('save-report').addEventListener('click', () => save(`${fileName()}.md`, writeReport(design), 'text/markdown'));

try {
  design = JSON.parse(localStorage.getItem(STORE));
  if (!design || !checkDesign(design).play) throw new Error('Nothing usable saved');
} catch {
  design = forge({ ...readBrief(), title: 'My first loop' });
}
show(design);
