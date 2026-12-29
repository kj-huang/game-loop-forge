import { readFileSync } from 'node:fs';

export const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

/** A design with nothing to report. Tests break one thing at a time. */
export const cleanDesign = () => readJson('examples/lantern-keepers.json');

export const find = (items, id) => items.find((item) => item.id === id);
