import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? process.env.PORT ?? 5173);
const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)));

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const normalized = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const target = join(root, normalized === '/' ? '/index.html' : normalized);
  return target.startsWith(root) ? target : join(root, 'index.html');
}

createServer((req, res) => {
  const requested = safePath(req.url ?? '/');
  const file = existsSync(requested) && statSync(requested).isFile()
    ? requested
    : join(root, 'index.html');

  res.writeHead(200, {
    'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => {
  console.log(`EcoRuta frontend listo en http://127.0.0.1:${port}`);
});
