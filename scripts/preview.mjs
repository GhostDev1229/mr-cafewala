import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf', '.txt': 'text/plain' };
const port = Number(process.env.PORT) || 4173;

createServer(async (req, res) => {
  try {
    const path = normalize(join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (path !== dist && !path.startsWith(dist + sep)) throw new Error('outside dist');
    const file = path === dist || path === dist + sep ? join(dist, 'index.html') : path;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Preview: http://localhost:${port}`));
