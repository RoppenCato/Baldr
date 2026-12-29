// A browser nobody sees (Chrome or Edge as it stands on the computer; nothing is installed), for tools/look.mjs. After the one of
// starters/driving-3d. It has a profile folder of its own, and at the end every process that uses that folder is stopped, and no other.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HERE = [process.env.BROWSER || '', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];

export async function openBrowser(args = []) {
  const exe = HERE.find((p) => p && existsSync(p)); if (!exe) throw new Error('no Chrome or Edge found: set BROWSER to its path');
  const port = 9600 + Math.floor(Math.random() * 300), profile = mkdtempSync(join(tmpdir(), 'side-look-')), mark = basename(profile);
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files=false', ...args, 'about:blank'], { stdio: 'ignore' });
  const mine = () => (process.platform !== 'win32' ? [] : String(spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -match '${mark}' } | ForEach-Object { $_.ProcessId }`], { encoding: 'utf8' }).stdout || '').split(/\s+/).filter(Boolean));
  const stop = () => { child.kill(); for (const id of mine()) spawnSync('taskkill', ['/PID', id, '/T', '/F'], { stdio: 'ignore' }); };   // Edge begins itself again under another number: so by its folder, not by the child alone
  let target = null; for (let i = 0; i < 80 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch { await sleep(200); } }
  if (!target) { stop(); throw new Error('the browser did not answer: ' + exe); }
  const ws = new WebSocket(target.webSocketDebuggerUrl), waiting = new Map(), errors = []; let id = 0; await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' ')); if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); });
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }), wrong = r.result.exceptionDetails; if (wrong) { errors.push('eval: ' + (wrong.exception?.description || wrong.text)); return null; } return r.result.result.value; };
  for (const d of ['Runtime', 'Page', 'Log']) await send(d + '.enable');
  return {
    errors, send, ev,
    async size(w, h, touch) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: touch ? 2 : 1, mobile: !!touch }); await send('Emulation.setTouchEmulationEnabled', { enabled: !!touch, maxTouchPoints: touch ? 5 : 1 }); },
    async open(url) { const r = await send('Page.navigate', { url }); if (r.result.errorText) throw new Error(url + ': ' + r.result.errorText); for (let i = 0; i < 100; i++) { await sleep(100); if (await ev(`document.readyState === 'complete' && typeof Game !== 'undefined' && Game.ready`)) return; } throw new Error('the game did not start: ' + errors.join(' | ')); },
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(r.result.data, 'base64')); },
    key: (code, on) => send('Input.dispatchKeyEvent', { type: on ? 'rawKeyDown' : 'keyUp', code, key: code.replace(/^Key/, '').toLowerCase(), windowsVirtualKeyCode: { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Escape: 27, Enter: 13, Space: 32 }[code] || code.charCodeAt(3) || 0 }),
    touch: (type, points) => send('Input.dispatchTouchEvent', { type, touchPoints: points }),
    async close() { ws.close(); stop(); await sleep(300); const left = mine().length; try { rmSync(profile, { recursive: true, force: true }); } catch { /* the system clears its own temp folder */ } return left; }
  };
}
