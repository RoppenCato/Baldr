// Looks at the running game with the Edge or Chrome that is on this computer, without a window. Used by shots.mjs, look.mjs and thumb.mjs.
//   const eye = await open({ width, height, dpr, touch }); await eye.go(url); await eye.run('dev.step(60)'); await eye.shot('a.png'); await eye.close();
// It stops what it started, also when it fails: a browser left running makes every later number wrong (MrDriver).
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
const PLACES = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open({ width = 412, height = 915, dpr = 1, touch = false, port = 0 } = {}) {
  const exe = PLACES.find((p) => p && existsSync(p));
  if (!exe) throw new Error('no Edge or Chrome found: set CHROME to its path');
  port ||= await new Promise((r) => { const q = createServer().listen(0, '127.0.0.1', () => { const n = q.address().port; q.close(() => r(n)); }); }); // a free one: two games may be looked at side by side
  const profile = mkdtempSync(join(tmpdir(), 'small2d-')), mark = basename(profile);
  const child = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let closed = false;
  const ours = () => (process.platform !== 'win32' ? [] : String(spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -match '${mark}' } | ForEach-Object { $_.ProcessId }`], { encoding: 'utf8' }).stdout || '').split(/\s+/).filter(Boolean));
  const stop = () => { if (closed) return; closed = true; child.kill(); for (const id of ours()) spawnSync('taskkill', ['/PID', id, '/T', '/F'], { stdio: 'ignore' }); };
  process.on('exit', stop);
  let page = null;
  for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch { await sleep(200); } }
  if (!page) { stop(); throw new Error('the browser did not answer'); }
  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = new Map(), faults = [];
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0;
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') faults.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') faults.push(d.params.args.map((a) => a.value || a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((r) => { const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  const size = (w, h, d = 1, t = false) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: d, mobile: t });
  await size(width, height, dpr, touch);
  const run = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  return {
    faults, send, run, size,
    async go(url, until = 'window.dev && dev.ready') { await send('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await sleep(100); try { if (await run(`!!(${until})`)) return true; } catch { /* not yet */ } } throw new Error(`not ready after 8 s: ${url} ${faults.slice(0, 3).join(' | ')}`); },
    async shot(file, clip) { const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); writeFileSync(file, Buffer.from(r.result.data, 'base64')); },
    async close() { try { ws.close(); } catch { /* gone */ } stop(); await sleep(300); try { rmSync(profile, { recursive: true, force: true }); } catch { /* the browser still holds it */ } return ours().length; },
  };
}
export { sleep };
