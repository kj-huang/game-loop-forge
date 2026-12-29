// Writes a folder with an MCP server that belongs to the person who asked for it.

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const template = join(root, 'templates', 'mcp');

/** Replaced when the folder is refreshed. Everything else in the folder belongs to its owner. */
const OURS = ['server.js', 'store.js', 'forge-tools.js', 'try.js', 'README.md', 'README.zh-TW.md'];
const THEIRS = ['my-tools.js', 'my-cards.json'];
const EXAMPLE = join('my-starters', 'night-market.json');

/** @returns {{ folder: string, name: string, server: string }} */
export function writeMcpServer(target) {
  const folder = resolve(target);
  const name = basename(folder).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-forge';
  const server = join(folder, 'server.js');
  const isNew = !OURS.some((file) => existsSync(join(folder, file)));
  const words = {
    name, node: process.execPath, jsonPath: JSON.stringify(server), shellPath: /^[\w./:-]+$/.test(server) ? server : `"${server}"`,
  };

  mkdirSync(folder, { recursive: true });
  for (const file of OURS) {
    const text = readFileSync(join(template, file), 'utf8');
    writeFileSync(join(folder, file), file.endsWith('.md') ? text.replace(/\{\{(\w+)\}\}/g, (_, word) => words[word]) : text);
  }
  if (isNew) {
    THEIRS.forEach((file) => cpSync(join(template, file), join(folder, file)));
    mkdirSync(join(folder, 'my-starters'), { recursive: true });
    cpSync(join(root, 'examples', 'night-market.json'), join(folder, EXAMPLE));
    const settings = {
      name,
      version: '0.1.0',
      private: true,
      type: 'module',
      engines: { node: '>=22.13' },
      scripts: { start: 'node server.js', try: 'node try.js', refresh: 'game-loop-forge mcp . --force' },
      dependencies: {
        '@modelcontextprotocol/server': '^2.6.0',
        'game-loop-forge': `file:${relative(folder, root).replaceAll('\\', '/')}`,
        zod: '^4.2.0',
      },
      devDependencies: { '@modelcontextprotocol/client': '^2.6.0' },
    };
    writeFileSync(join(folder, 'package.json'), `${JSON.stringify(settings, null, 2)}\n`);
  }
  return { folder, name, server };
}
