// A browser nobody sees, for the tools: the Edge or Chrome that is on this computer, started without a window and without sound, driven through
// its own debugging port. Nothing to install (Node 22 or newer has the WebSocket). The page is opened from disk, as the player opens it.
//   const b = await open({ size: '1920x1080', port: 5201 }); await b.go('?mute=1&scene=wolves'); await b.ev('Game.debug().hero.x');
//   await b.shot('a.jpg'); await b.key('KeyW', true); await b.close()        b.errors: everything the page threw or could not load
// A profile of its own in the temp folder; close() stops every process that carries its name (Edge starts itself anew under another number)
// and says how many are left.
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const root = path.resolve(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
const WHERE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
async function open(o = {}) {
  const exe = o.browser || WHERE.find(f => fs.existsSync(f)); if (!exe) throw new Error('no Edge or Chrome found');
  const [w, h] = (o.size || '1920x1080').split('x').map(Number), port = Number(o.port || 5201), tag = 'canvas-look-' + process.pid + '-' + Math.random().toString(36).slice(2, 7), dir = path.join(os.tmpdir(), tag);
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--window-size=' + w + ',' + h, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--force-device-scale-factor=1', '--disable-background-timer-throttling', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ws, n = 0; const wait = new Map(), errors = [], heard = [];
  for (let i = 0; i < 60 && !ws; i++) { await sleep(150); try { const t = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(q => q.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch (e) { /* not up yet */ } }
  if (!ws) { child.kill(); throw new Error('the browser did not answer on port ' + port); }
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++n; wait.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const p = wait.get(d.id); wait.delete(d.id); if (p) d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); return; }
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled') { const s = d.params.args.map(a => a.value || a.description || '').join(' '); if (d.params.type === 'error') errors.push(s); else heard.push(s); }
    else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); };
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const b = { errors, heard, send, sleep,
    async ev(code) { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; },
    async go(query = '', page = 'index.html') { await send('Page.navigate', { url: pathToFileURL(path.join(root, page)).href + query }); for (let i = 0; i < 100; i++) { await sleep(100); try { if (await b.ev('typeof Game === "object" && Game.debug().ready()')) return true; } catch (e) { /* not there yet */ } } throw new Error('the game was not ready in ten seconds: ' + errors.join(' | ')); },
    async key(code, isDown) { await send('Runtime.evaluate', { expression: 'window.dispatchEvent(new KeyboardEvent(' + JSON.stringify(isDown ? 'keydown' : 'keyup') + ', { code: ' + JSON.stringify(code) + ' }))' }); },
    async mouse(type, x, y, button = 'left') { await send('Input.dispatchMouseEvent', { type, x, y, button, clickCount: 1 }); },
    async shot(file) { const jpg = /\.jpe?g$/.test(file), r = await send('Page.captureScreenshot', jpg ? { format: 'jpeg', quality: 90 } : { format: 'png' }); fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); return file; },
    async close() { try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch (e) { /* already closing */ } try { ws.close(); } catch (e) { /* closed */ } await sleep(300); const left = stop(tag); await sleep(200); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* the temp folder is cleared some day */ } return left; } };
  return b;
}
function mine(tag) { if (process.platform !== 'win32') return []; const s = execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe' or Name='chrome.exe'\" | Where-Object { $_.CommandLine -like '*" + tag + "*' } | ForEach-Object { $_.ProcessId }"], { encoding: 'utf8' }); return s.split(/\s+/).filter(Boolean); }
function stop(tag) { for (const id of mine(tag)) { try { execFileSync('taskkill', ['/PID', id, '/T', '/F'], { stdio: 'ignore' }); } catch (e) { /* gone with its parent */ } } return mine(tag).length; }
function args() { const a = process.argv.slice(2), o = { _: [] }; for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) { o._.push(a[i]); continue; } const v = a[i + 1]; if (v === undefined || v.startsWith('--')) o[a[i].slice(2)] = true; else { o[a[i].slice(2)] = v; i++; } } return o; }
module.exports = { open, args, sleep, root };
