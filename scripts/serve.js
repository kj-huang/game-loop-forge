// Serves the repository so the playground can load its modules. No build step.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === '/') return response.writeHead(302, { location: '/playground/' }).end();
  try {
    // normalize() on an absolute path cannot climb above "/", so nothing outside the repository is served.
    const path = normalize(decodeURIComponent(pathname.endsWith('/') ? `${pathname}index.html` : pathname));
    const body = await readFile(join(root, path));
    response.writeHead(200, { 'content-type': `${types[extname(path)] ?? 'text/plain'}; charset=utf-8` }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`Port ${port} is already in use. The playground may be running already. To use another port, set PORT.`);
  process.exitCode = 1;
}).listen(port, '127.0.0.1', () => console.log(`Playground: http://localhost:${port}/playground/`));
