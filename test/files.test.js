import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { checkDesign, nationcraft, schema } from '../src/index.js';
import { KEYWORDS, validate } from '../src/schema.js';
import { pages } from '../scripts/docs.js';
import { readJson } from './helpers.js';

const examples = readdirSync(new URL('../examples/', import.meta.url)).filter((name) => name.endsWith('.json'));

test('the schema only uses keywords the validator understands', () => {
  const visit = (node) => {
    for (const [key, value] of Object.entries(node)) {
      assert.ok(KEYWORDS.has(key), `${key} is not supported by src/schema.js`);
      if (key === 'pattern') assert.ok(node.description, `the pattern ${value} needs a description, which is shown when it fails`);
      if (['properties', '$defs'].includes(key)) Object.values(value).forEach(visit);
      else if (key === 'oneOf') value.forEach(visit);
      else if (['items', 'additionalProperties'].includes(key) && typeof value === 'object') visit(value);
    }
  };
  visit(schema);
});

test('validator messages say where and what', () => {
  const problems = validate({ ...readJson('examples/night-market.json'), kind: 'toy', actions: [{ id: 'Bad Id', name: 'x', does: 'x', gains: { coin: [1] } }] }, schema);
  assert.deepEqual(problems.map(({ path }) => path), ['kind', 'actions[0].id', 'actions[0].gains.coin']);
  assert.match(problems[0].message, /one of game, product, not "toy"/);
});

for (const name of examples) {
  test(`examples/${name} is in the state it claims`, () => {
    const { findings } = checkDesign(readJson(`examples/${name}`));
    if (name === 'gem-rush.json') {
      const found = new Set(findings.map((finding) => finding.check));
      for (const id of ['paid-chance', 'paid-progress', 'paid-relief', 'no-spending-limit', 'punishes-absence', 'pressure-heavy', 'habit-unexamined']) assert.ok(found.has(id), id);
    } else {
      assert.deepEqual(findings, []);
    }
  });
}

test('generated pages are up to date (run: npm run docs)', () => {
  for (const [path, text] of Object.entries(pages())) {
    assert.equal(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), text, path);
  }
});

test('the guides mention every field of the format', () => {
  const guide = ['format', 'nation'].map((name) => readFileSync(new URL(`../docs/${name}.md`, import.meta.url), 'utf8')).join('\n');
  const fields = new Set();
  const visit = (node) => {
    Object.entries(node.properties ?? {}).forEach(([key, value]) => { fields.add(key); visit(value); });
    if (node.items) visit(node.items);
    Object.values(node.$defs ?? {}).forEach(visit);
    node.oneOf?.forEach(visit);
    if (typeof node.additionalProperties === 'object') visit(node.additionalProperties);
  };
  visit(schema);
  const missing = [...fields].filter((field) => !guide.includes(`\`${field}\``));
  assert.deepEqual(missing, []);
});

test('the conditions and goals in the data and in the format are the same', () => {
  const { properties } = schema.properties.nation;
  assert.deepEqual(Object.keys(properties.variables.properties), nationcraft.variables.map(({ id }) => id));
  assert.deepEqual(properties.goals.items.enum, nationcraft.goals.map(({ id }) => id));
});

test('links between files in the repository work', () => {
  const documents = ['README.md', 'README.zh-TW.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'NOTICE.md', ...readdirSync(new URL('../docs/', import.meta.url)).filter((n) => n.endsWith('.md')).map((n) => `docs/${n}`)];
  for (const path of documents) {
    const base = new URL(`../${path}`, import.meta.url);
    const text = readFileSync(base, 'utf8');
    for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)) {
      assert.doesNotThrow(() => readFileSync(new URL(link.endsWith('/') ? `${link}index.html` : link, base)), `${path} links to ${link}`);
    }
  }
});
