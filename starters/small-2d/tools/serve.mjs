// Serves this folder to a browser: node tools/serve.mjs [--port 5190] [--lan] [--open]
// The port is taken if it is free, else the next one. --lan: phones on the same home network reach it too (its address is printed); without it only
// this computer does. Nothing is opened to the internet, nothing outside this folder is given out. Before it starts it copies the recordings the idea
// names out of Baldr's library, if Baldr is on this computer (tools/sounds.mjs).
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
export function give(root, url, res) { // one file out of `root`, or false
  let p;
  try { p = resolve(root, '.' + decodeURIComponent(new URL(url, 'http://x').pathname)); } catch { return false; }
  if (p !== root && !p.startsWith(root + sep)) return false; // never a step outside
  if (p.slice(root.length).split(sep).some((d) => d.startsWith('.') || d === 'node_modules')) return false;
  try { let s = statSync(p); if (s.isDirectory()) { p = join(p, 'index.html'); s = statSync(p); } res.writeHead(200, { 'content-type': TYPES[extname(p).toLowerCase()] ?? 'application/octet-stream', 'content-length': s.size, 'cache-control': 'no-store' }); } catch { return false; }
  createReadStream(p).pipe(res);
  return true;
}
export function listen(server, port, lan) { // the port, or the next free one
  return new Promise((ok, no) => {
    let left = 20;
    server.on('error', (e) => { if (e.code === 'EADDRINUSE' && left-- > 0) server.listen(++port, lan ? '0.0.0.0' : '127.0.0.1'); else no(e); });
    server.on('listening', () => ok(port));
    server.listen(port, lan ? '0.0.0.0' : '127.0.0.1');
  });
}
export const homeAddress = () => Object.values(networkInterfaces()).flat().find((a) => a && a.family === 'IPv4' && !a.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(a.address))?.address;
export const show = (url) => spawn(process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open', process.platform === 'win32' ? ['/c', 'start', '', url] : [url], { stdio: 'ignore', detached: true }).unref();

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), lan = args.includes('--lan'), want = Number(args[args.indexOf('--port') + 1]) || Number(process.env.PORT) || 5190, root = resolve(fileURLToPath(import.meta.url), '..', '..');
  try { const { fetchSounds } = await import('./sounds.mjs'); const r = await fetchSounds(root); if (r) console.log(r); } catch (e) { console.log(`sounds: ${e.message}`); }
  const server = createServer((req, res) => { if (!give(root, req.url, res)) { res.writeHead(404); res.end('not here'); } });
  const port = await listen(server, want, lan), here = `http://localhost:${port}/`;
  console.log(`${here}            to play\n${here}?mute=1     without a sound, for tests`);
  if (lan) console.log(homeAddress() ? `http://${homeAddress()}:${port}/     on a phone in the same home network (Windows may ask once whether Node may be reached: private networks)` : 'no home network found');
  if (args.includes('--open')) show(here);
}
