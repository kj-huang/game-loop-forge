// Tries the server without an AI app.
//   npm run try                                              lists every tool
//   npm run try -- forge_list_cards '{"drive":"ownership"}'  calls one tool

import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport, getDefaultEnvironment } from '@modelcontextprotocol/client/stdio';

const [tool, input = '{}'] = process.argv.slice(2);
const client = new Client({ name: 'try', version: '1.0.0' });
const env = { ...getDefaultEnvironment(), ...(process.env.DESIGNS_FOLDER && { DESIGNS_FOLDER: process.env.DESIGNS_FOLDER }) };

try {
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'], cwd: import.meta.dirname, env }));
  if (tool) {
    const result = await client.callTool({ name: tool, arguments: JSON.parse(input) });
    console.log(result.content.map((part) => part.text).join('\n'));
    if (result.isError) process.exitCode = 1;
  } else {
    const { tools } = await client.listTools();
    tools.forEach(({ name, title }) => console.log(`${name.padEnd(24)}${title}`));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
