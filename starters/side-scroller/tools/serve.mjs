// A small server for the game's own folder.   node tools/serve.mjs [--port 5211] [--phone]
// --phone: also for a phone on the same wifi, and it says the address to type there (Windows may ask once whether Node may be reached).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), KIND = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
export function serve(port, host = '127.0.0.1') {
  const s = createServer(async (q, a) => {
    const file = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')));
    if (!file.startsWith(root + sep)) { a.writeHead(403).end(); return; }
    try { const b = await readFile(file); a.writeHead(200, { 'content-type': KIND[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(b); } catch { a.writeHead(404).end('not here'); }
  });
  return new Promise((ok, no) => { s.once('error', no); s.listen(port, host, () => ok(s)); });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--port'), port = i > 0 ? Number(process.argv[i + 1]) : 5211, phone = process.argv.includes('--phone'); await serve(port, phone ? '0.0.0.0' : '127.0.0.1'); console.log('http://localhost:' + port + '/');
  if (phone) for (const list of Object.values(networkInterfaces())) for (const n of list) if (n.family === 'IPv4' && !n.internal) console.log('on the phone: http://' + n.address + ':' + port + '/');
}
