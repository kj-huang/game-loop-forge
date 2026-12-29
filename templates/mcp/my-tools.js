// Your own tools. This one is an example: change it, copy it or delete it.
//
// A tool has a name, a description that tells the AI when to use it, the inputs it takes,
// and a function that returns text. `store` can read and save your designs (see store.js).
// Give every tool a name of its own. To print something while you work, use console.error:
// console.log would end up in the middle of the conversation with the AI app.

import * as z from 'zod/v4';

export function registerMyTools(server, store) {
  server.registerTool('my_playtest_sheet', {
    title: 'Playtest sheet',
    description: 'Make a one-page sheet for testing a design with real people: the rules to read aloud and what to watch for.',
    inputSchema: z.strictObject({ name: z.string().describe('Name of a saved design') }),
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async ({ name }) => {
    const design = store.readDesign(name);
    const names = Object.fromEntries([...design.resources, ...design.actions].map((item) => [item.id, item.name]));
    const plain = (rule) => rule.replace(/\{([a-z0-9-]+)\}/g, (_, id) => names[id] ?? id);
    const lines = [
      `# Playtest: ${design.title}`,
      '',
      'Read these aloud, then stop explaining:',
      ...design.rules.map((rule) => `- ${plain(rule.text)}`),
      '',
      'Watch for:',
      ...design.actions.filter((action) => action.choice).map((action) => `- ${action.name}: did they stop to think? (${action.choice})`),
      '- The first moment someone looked bored or lost.',
      '',
      'Ask afterwards: What did you want to do that the rules did not allow?',
    ];
    return { content: [{ type: 'text', text: lines.join('\n') }] };
  });
}
