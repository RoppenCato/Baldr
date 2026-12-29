// The installed game after a publish: npm run installed   (about half a minute)
// Builds it twice, serves the builds from a small host that behaves as the real ones do (a missing file is answered with the page and "200"), and opens the installed copy as a phone would:
//   the first visit is kept on the device; after a publish it opens as the new build, with one reload; in the middle of a publish it plays the old one, whole; with no network it plays.
// The cure itself: src/update.js and the service worker's part of vite.config.js, taken from starters/phone-pwa, whose own `npm run installed` tries more (a slow net, a publish while he plays).
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, sleep } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), temp = mkdtempSync(join(tmpdir(), 'builds-')), PORT = 4197,
  TYPES = {
    '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary',
    '.webmanifest': 'application/manifest+json'
  };
let faults = 0, dir = '', gone = null, host = null, b = null; const say = (ok, words) => { if (!ok) faults++; console.log(`  ${ok ? 'ok   ' : 'FAULT'} ${words}`); };
const build = (mark) => {
  const r = spawnSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'error'],
    { cwd: root, env: { ...process.env, BUILT: mark }, encoding: 'utf8' }); if (r.status) throw new Error(r.stderr || r.stdout);
  cpSync(join(root, 'dist'), join(temp, mark), { recursive: true }); return join(temp, mark);
};
const up = () => new Promise((done) => {
  host = createServer((q, a) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname); let file = join(dir, path === '/' ? 'index.html' : path);
    try { if (gone?.test(path) || !statSync(file).isFile()) throw 0; } catch { file = join(dir, 'index.html'); }
    a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); a.end(readFileSync(file));
  }).listen(PORT, done);
});
const down = () => new Promise((done) => { host.closeAllConnections(); host.close(done); });
const open = async () => {
  const t = Date.now(); await b.open(`http://localhost:${PORT}/?vol=0`);
  return {
    ...(await b.ev(`(async () => { for (let i = 0; i < 100 && !window.dev?.ready; i++) await new Promise((r) => setTimeout(r, 100)); return { built: dev.built, kept: !!navigator.serviceWorker.controller, errors: dev.errors.length, stands: !!dev.S }; })()`)),
    s: ((Date.now() - t) / 1000).toFixed(1)
  };
};
try {
  const A = build('A'), B = build('B'); dir = A; await up(); b = await openBrowser({ size: '412x915' });
  let g = await open(); say(g.built === 'A' && g.stands && !g.errors, `the first visit: build ${g.built}, ${g.s} s`);
  say(await b.ev(`(async () => { for (let i = 0; i < 100; i++) { const r = await navigator.serviceWorker.getRegistration(); if (r?.active) return true; await new Promise((q) => setTimeout(q, 100)); } return false; })()`),
    'it is kept on the device');
  const no = (await b.send('Page.getInstallabilityErrors')).result.installabilityErrors;
  say(!no.length, `the browser would install it${no.length ? `: no, ${JSON.stringify(no)}` : ''}`);
  g = await open(); say(g.built === 'A' && g.kept, `opened again, from its own copy: build ${g.built}, ${g.s} s`);
  dir = B; gone = /assets.*js/; g = await open(); say(g.built === 'A' && g.stands && !g.errors, `opened in the middle of a publish: build ${g.built}, whole, ${g.s} s`);
  gone = null; await b.ev('sessionStorage.clear()'); g = await open(); say(g.built === 'B' && g.stands && !g.errors, `after the publish: build ${g.built}, ${g.s} s`);
  await down(); await sleep(200); g = await open(); say(g.built === 'B' && g.stands && !g.errors, `with no network: build ${g.built}, ${g.s} s`);
} catch (e) { faults++; console.log(`  FAULT ${e.stack || e}`); } finally { await b?.close(); host?.close(); rmSync(temp, { recursive: true, force: true }); }
console.log(faults ? `${faults} FAULT(S)` : 'all as it should be'); process.exit(faults ? 1 : 0);
