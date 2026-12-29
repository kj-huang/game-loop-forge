import { readFileSync } from 'node:fs';

export const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

/** A design with nothing to report. Tests break one thing at a time, so its own tests stay out of the way. */
export function cleanDesign() {
  const { tests, ...design } = readJson('examples/lantern-keepers.json');
  return design;
}

export const find = (items, id) => items.find((item) => item.id === id);
