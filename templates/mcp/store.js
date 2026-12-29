// Reads and writes the files in this folder. Only designs/ is ever written to.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkDesign, starterFrom } from 'game-loop-forge';

const here = import.meta.dirname;
/** Set DESIGNS_FOLDER to keep designs somewhere else, such as your game's own repository. */
export const designsFolder = resolve(here, process.env.DESIGNS_FOLDER ?? 'designs');

const NAME = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ -]*$/u;
const jsonNames = (folder) => (existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.json')).map((file) => file.slice(0, -5)).sort() : []);

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(`Could not read ${path}: ${error.message}`);
  }
}

function pathOf(name) {
  // Names cannot contain dots or slashes, so a tool call can never reach outside the folder.
  if (!NAME.test(name)) throw new Error(`"${name}" cannot be a design name. Use letters, digits, spaces, hyphens and underscores, in any language.`);
  return join(designsFolder, `${name}.json`);
}

export const listDesigns = () => jsonNames(designsFolder);
export const hasDesign = (name) => existsSync(pathOf(name));

export function readDesign(name) {
  if (!hasDesign(name)) throw new Error(`There is no design called "${name}". Existing designs: ${listDesigns().join(', ') || 'none yet'}.`);
  return readJson(pathOf(name));
}

export function writeDesign(name, design, { replace = false } = {}) {
  if (hasDesign(name) && !replace) throw new Error(`"${name}" already exists. Choose another name, or send replace: true to overwrite it.`);
  mkdirSync(designsFolder, { recursive: true });
  writeFileSync(pathOf(name), `${JSON.stringify(design, null, 2)}\n`);
}

/** Your own cards and starters. They are read again on every call, so edits work without a restart. */
export function readLibrary() {
  const folder = join(here, 'my-starters');
  return {
    cards: readJson(join(here, 'my-cards.json')),
    starters: jsonNames(folder).map((id) => {
      try {
        const design = readJson(join(folder, `${id}.json`));
        const problems = checkDesign(design, { sessions: 1, trials: 1 }).findings.filter(({ group, level }) => group === 'file' && level === 'error');
        if (problems.length) throw new Error(problems.map(({ message }) => message).join(' '));
        return starterFrom(id, design);
      } catch (error) {
        throw new Error(`my-starters/${id}.json is not a complete design: ${error.message}`);
      }
    }),
  };
}
