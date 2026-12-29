#!/usr/bin/env node
// Your own forge as a local MCP server. An AI app starts this file and talks to it
// over stdin and stdout, so nothing here may use console.log. Use console.error.

import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerForgeTools } from './forge-tools.js';
import { registerMyTools } from './my-tools.js';
import * as store from './store.js';
import settings from './package.json' with { type: 'json' };

const instructions = `This server helps someone design a game, or a product that borrows from games.
A design is one JSON file with resources, actions, loops and rules.

Work in this order:
1. Ask who the player is, what they do, and why they would care. Ask before you invent.
2. Pick a starter with forge_list_starters and make a first design with forge_new_design.
3. Replace the starter's words with the person's own. Read forge_describe_format before you edit a design.
4. After each change, run forge_check_design. Fix errors and warnings. Put the questions to the person and let them answer.
5. Use forge_play_design to see whether the numbers hold up over time, and forge_compare_values before you change one.
6. Ask how it should play out for different people: someone in a hurry, someone who never does one of the things. Write that down as "tests" in the design. Then change the design until forge_run_tests holds.

The tests say what the person wants. Do not change one to make it pass unless they agree.
For a design meant for a whole country, region or city, also use forge_list_conditions.

The checks find contradictions and gaps. They cannot tell whether a game is fun, so end by suggesting a playtest with real people.`;

serveStdio(() => {
  const server = new McpServer({ name: settings.name, version: settings.version }, { instructions });
  registerForgeTools(server, store);
  registerMyTools(server, store);
  return server;
}, { onerror: (error) => console.error(error) }); // Without this, a mistake in my-tools.js would not say where it is.
console.error(`${settings.name} is running. Designs are kept in ${store.designsFolder}`);
