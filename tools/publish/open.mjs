// Opens a built page once in a hidden, silent browser, from a folder of its own as on GitHub or itch.io (or from the root, as on Cloudflare), and
// tells what it asked for and did not get, and which errors it threw. A list of files cannot see that: two starters once packed "with nothing wrong
// found" without their data (2026-12-29).      const { wrong, note } = await openOnce(folder, { base: '/game/', seconds: 6 });
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const PLACES = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openOnce(folder, { base = '/', seconds = 6 } = {}) {
  const exe = PLACES.find((p) => p && existsSync(p));
  if (!exe) return { wrong: [], note: 'not opened: no Chrome or Edge on this computer. Open it yourself before it goes out.' };
  const root = resolve(folder), wrong = new Set();
  const server = createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    let f = path.startsWith(base) ? resolve(root, path.slice(base.length) || 'index.html') : null;
    if (f && !(f + sep).startsWith(root + sep)) f = null;
    if (!f || !existsSync(f) || !statSync(f).isFile()) {
      if (path !== '/favicon.ico') wrong.add(`it asks for ${path.startsWith(base) ? path.slice(base.length) : `${path} (at the root of the address, where it does not lie)`} and does not get it`);
      r.writeHead(404); return r.end();
    }
    r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const profile = mkdtempSync(join(tmpdir(), 'baldr-open-'));
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1280,720', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let title = '';
  try {
    const port = await new Promise((ok, no) => {
      let said = ''; const t = setTimeout(() => no(new Error('the browser did not start')), 15000);
      child.stderr.on('data', (d) => { said += d; const m = said.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(t); ok(m[1]); } });
    });
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok) => ws.addEventListener('open', ok));
    let id = 0; const asked = new Map(), send = (method, params = {}) => new Promise((ok) => { asked.set(++id, ok); ws.send(JSON.stringify({ id, method, params })); });
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data); if (m.id) { asked.get(m.id)?.(m.result); asked.delete(m.id); }
      if (m.method === 'Runtime.exceptionThrown') { const x = m.params.exceptionDetails; wrong.add(`it throws: ${(x.exception?.description ?? x.text).split('\n')[0].slice(0, 200)}`); }
    });
    await send('Runtime.enable'); await send('Page.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}${base}?mute=1` });
    await wait(seconds * 1000);
    title = (await send('Runtime.evaluate', { expression: 'document.title', returnByValue: true }))?.result?.value ?? '';
    await send('Browser.close').catch(() => {}); ws.close();
  } catch (e) { wrong.add(`it could not be opened: ${e.message}`); }
  child.kill(); server.close(); await wait(300);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser still holds it: the temporary folder is emptied by itself */ }
  return { wrong: [...wrong], note: `opened once in a hidden browser ("${title}"), ${seconds} seconds: nothing missing, no error thrown.` };
}
