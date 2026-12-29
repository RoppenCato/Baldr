// A browser nobody sees, for the tools beside this: it opens a page at a true size, presses keys and buttons, takes
// pictures, and is gone when the tool ends. It needs Chrome or Edge on the computer; nothing is installed.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PATHS = {
  chrome: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  edge: ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'],
};
/** The browser's path: `which` is 'chrome', 'edge' or a path of its own; without it, whichever is here. */
export function findBrowser(which) {
  const list = PATHS[which] || (which ? [which] : [process.env.CHROME || '', ...PATHS.chrome, ...PATHS.edge]);
  return list.find((p) => p && existsSync(p)) || null;
}

/** The hidden browsers running on this computer, one line each (Windows only: elsewhere a closed browser is closed). */
function hiddenBrowsers() {
  if (process.platform !== 'win32') return [];
  const out = spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -match '--headless' -and $_.CommandLine -notmatch '--type=' } | ForEach-Object { "$($_.ProcessId) $($_.CommandLine)" }`],
    { encoding: 'utf8' });
  return String(out.stdout || '').split(/\r?\n/).filter(Boolean);
}

/**
 * Starts a hidden browser of `size` ('1920x1080'; under 700 on its smaller side it is a phone's screen: two pixels a point, touch).
 * Everything it can do is in what it returns. `args`: more of the browser's own switches.
 */
export async function openBrowser({ size = '1920x1080', which = '', args = [] } = {}) {
  const exe = findBrowser(which);
  if (!exe) throw new Error('No Chrome or Edge found. Give its path: --browser "<path>"');
  const [width, height] = size.split('x').map(Number);
  const phone = Math.min(width, height) < 700;
  const port = 9400 + Math.floor(Math.random() * 500);
  const profile = mkdtempSync(join(tmpdir(), 'hidden-'));
  const mine = (line) => line.includes(basename(profile));
  const child = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--no-first-run', '--mute-audio', ...args, 'about:blank'], { stdio: 'ignore' });
  // Edge starts itself again under another process id, so killing the one started here leaves it running with the game
  // in it (MrDriver, 2026-12-11: twelve were left on the computer, and made every later number wrong). Whatever still
  // holds this run's profile is stopped when the tool ends, however it ends.
  const stopMine = () => {
    child.kill();
    for (const line of hiddenBrowsers().filter(mine)) spawnSync('taskkill', ['/PID', line.split(' ')[0], '/T', '/F'], { stdio: 'ignore' });
  };
  process.on('exit', stopMine);

  let target = null;
  for (let i = 0; i < 80 && !target; i++) {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    } catch {
      await sleep(250);
    }
  }
  if (!target) throw new Error(`The browser did not answer: ${exe}`);
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const waiting = new Map();
  const errors = [];
  // Files that did not come: { file, why, stops }. Without a script of its own the page never begins, so that one ends the waiting at once; without a sound or a model it goes on.
  const missing = [], asked = new Map(), miss = (url, why, type) => {
    const file = url.replace(/^\w+:\/\/[^/]+/, '') || '/'; if (/favicon|^data:|^blob:/.test(url) || missing.some((m) => m.file === file)) return;
    missing.push({ file, why, stops: type === 'Script' || type === 'Document' });
  };
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (waiting.has(d.id)) {
      waiting.get(d.id)(d);
      waiting.delete(d.id);
    }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Network.requestWillBeSent') asked.set(d.params.requestId, d.params.request.url);
    if (d.method === 'Network.responseReceived' && d.params.response.status >= 400)
      miss(d.params.response.url, `${d.params.response.status} ${d.params.response.statusText}`.trim(), d.params.type);
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) miss(asked.get(d.params.requestId) || 'a file', d.params.errorText, d.params.type);
    // (what the browser itself writes in its log: a script of the wrong kind, a thing the page may not do; files that did not come are told above)
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && d.params.entry.source !== 'network')
      errors.push(`${d.params.entry.text}${d.params.entry.url ? ` (${d.params.entry.url.replace(/^\w+:\/\/[^/]+/, '')})` : ''}`);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' '));
  });
  /** The browser's own command (the DevTools protocol). */
  const send = (method, params = {}) => new Promise((r) => {
    waiting.set(++id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });
  /** Runs a script in the page and gives back what it is worth; a fault comes back as a text that begins with ERR. */
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    const wrong = r.result.exceptionDetails;
    return wrong ? `ERR ${wrong.exception?.description || wrong.text}` : r.result.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Log.enable');
  // (The window's own size is not the page's, and never under 500 wide: only this gives a phone's true 412.)
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });

  return {
    name: basename(exe).replace('.exe', ''),
    phone,
    errors,
    missing,
    send,
    ev,
    /** Opens the page and waits until it stands (window.dev.ready, src/main.js). It stops at once when a script did not come or cannot be read, 4 s after another fault, and after 40 s of nothing. */
    async open(url) {
      errors.length = missing.length = 0; const went = await send('Page.navigate', { url });
      if (went.result.errorText) throw new Error(`Nothing answers at ${url} (${went.result.errorText}). Is the game running (npm run dev)?`);
      const board = `document.querySelector('#boards')`, asks = `!!(window.dev && dev.ready) || (${board}?.dataset.open === 'fault' ? ${board}.innerText : false)`;
      let ready = null, wrong = 0;
      for (let i = 0; i < 160 && ready !== true; i++) {
        await sleep(250); ready = await ev(asks); if (errors.length && !wrong) wrong = i;
        if (typeof ready === 'string' || missing.some((m) => m.stops) || (wrong && i - wrong > 16) || errors.some((e) => /^SyntaxError/.test(e))) break;
      }
      if (ready !== true) {
        // (the dev server says in its answer which import it did not find)
        for (const m of missing) if (m.stops && /^5/.test(m.why)) {
          const said = await fetch(new URL(m.file, url)).then((r) => r.text()).catch(() => ''),
            q = '(?:\\\\?"|&quot;)', line = new RegExp(`Failed to resolve import ${q}([^"\\\\&]+)${q} from ${q}([^"\\\\&]+)`).exec(said);
          if (line) m.why = `it asks for "${line[1]}", which is not there`;
        }
        const why = [ready || '', ...missing.map((m) => `${m.file} did not come (${m.why})`), ...errors.slice(0, 3)].filter(Boolean).join(' | ');
        throw new Error(`The game did not begin at ${url}. ${why || 'It gives no reason: npx vite build names a wrong import.'}`);
      }
      await sleep(200);
    },
    /** A finger: kind 'touchStart', 'touchMove', 'touchEnd'; points [[x, y], ...]. */
    finger: (kind, points = []) => send('Input.dispatchTouchEvent', { type: kind, touchPoints: points.map(([x, y], id) => ({ x, y, id })) }),
    key: (type, code) => ev(`document.querySelector('#view').dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', bubbles: true, composed: true })); 1`),
    async tap(code) {
      await this.key('keydown', code);
      await this.key('keyup', code);
    },
    /**
     * A real press on the thing `selector` names, at its middle: what lies on top there gets it. A script's click()
     * goes past all that, so a button under another, or one that lets presses through, is found only this way.
     */
    async press(selector) {
      const s = JSON.stringify(selector);
      const at = await ev(`(() => { const b = document.querySelector(${s}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; const top = document.elementFromPoint(x, y); return { x, y, ok: !!top && (top === b || b.contains(top)), top: top ? (top.id ? '#' + top.id : top.tagName.toLowerCase() + (top.className ? '.' + top.className : '')) : 'nothing' }; })()`);
      if (!at || !at.x) return { ok: false, words: `${selector}: not on the screen` };
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 });
      return { ok: at.ok, words: `${selector} at (${Math.round(at.x)}, ${Math.round(at.y)}): ${at.ok ? 'the press lands on it' : `the press lands on ${at.top}, NOT on it`}` };
    },
    async shot(file) {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(file, Buffer.from(r.result.data, 'base64'));
    },
    /** Closes it and says how many hidden browsers are left: of this run (must be 0) and of others. */
    async close() {
      ws.close();
      stopMine();
      await sleep(400);
      const left = hiddenBrowsers();
      console.log(`hidden browsers left: ${left.filter(mine).length}${left.length ? ` (and ${left.filter((l) => !mine(l)).length} not of this run: their work makes these numbers worse)` : ''}`);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {
        // (the browser may hold a file for a moment more; the temp folder is the system's to clear)
      }
    },
  };
}

/** The switches after `--`: `flag('sound')`, `opt('size', '1920x1080')`. */
export function readArgs(argv = process.argv.slice(2)) {
  return {
    flag: (name) => argv.includes(`--${name}`),
    opt: (name, def) => {
      const i = argv.indexOf(`--${name}`);
      return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : def;
    },
  };
}
