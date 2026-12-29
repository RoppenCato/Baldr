// A browser nobody sees, for the tools beside this: it opens a page at a true size, presses keys and buttons, takes
// pictures, and is gone when the tool ends. It needs Chrome or Edge on the computer; nothing is installed.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PATHS = {
  chrome: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  edge: ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'],
};
/** The browser's path: `which` is 'chrome', 'edge' or a path of its own; without it, whichever is here. */
function findBrowser(which) {
  const list = PATHS[which] || (which ? [which] : [process.env.CHROME || '', ...PATHS.chrome, ...PATHS.edge]);
  return list.find((p) => p && existsSync(p)) || null;
}

/** The hidden browsers running on this computer, one line each (Windows only: elsewhere a closed browser is closed). */
function hiddenBrowsers() {
  if (process.platform !== 'win32') return [];
  const out = spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -match '--headless' -and $_.CommandLine -notmatch '--type=' } | ForEach-Object { "$($_.ProcessId) $($_.CommandLine)" }`], { encoding: 'utf8' });
  return String(out.stdout || '').split(/\r?\n/).filter(Boolean);
}

/**
 * Starts a hidden browser of `size` ('1920x1080'; under 700 wide it is a phone's screen: two pixels a point, touch).
 * Everything it can do is in what it returns. `args`: more of the browser's own switches.
 */
export async function openBrowser({ size = '1920x1080', which = '', args = [] } = {}) {
  const exe = findBrowser(which);
  if (!exe) throw new Error('No Chrome or Edge found. Give its path: --browser "<path>"');
  const [width, height] = size.split('x').map(Number);
  const phone = width < 700;
  const port = 9400 + Math.floor(Math.random() * 500);
  const profile = mkdtempSync(join(tmpdir(), 'hidden-'));
  const mine = (line) => line.includes(basename(profile));
  const child = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--no-first-run', '--mute-audio', ...args, 'about:blank'], { stdio: 'ignore' });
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
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (waiting.has(d.id)) {
      waiting.get(d.id)(d);
      waiting.delete(d.id);
    }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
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
  // (The window's own size is not the page's, and never under 500 wide: only this gives a phone's true 412.)
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });

  return {
    name: basename(exe).replace('.exe', ''),
    phone,
    errors,
    send,
    ev,
    /** Opens the game and waits until its town is built (the start screen's big button is pressed, as he would). */
    async open(url) {
      const went = await send('Page.navigate', { url });
      if (went.result.errorText) throw new Error(`Nothing answers at ${url} (${went.result.errorText}). Is the game running (npm run dev)?`);
      let town = null;
      for (let i = 0; i < 160 && !town; i++) {
        await sleep(250);
        town = await ev(`typeof dev !== 'undefined' && dev.town() ? dev.town().id : null`);
        if (!town && i === 8) await ev(`(() => { const m = document.getElementById('menu'); const b = document.getElementById('continueBtn'); if (m && !m.hidden && b) b.click(); return 1; })()`);
      }
      if (!town || String(town).startsWith('ERR')) throw new Error(`No town after 40 seconds at ${url}. Is the game running (npm run dev)? ${town || ''} ${errors.slice(0, 3).join(' | ')}`);
      // Any sheet over the game is closed by its own button.
      await ev(`(() => { for (const b of document.querySelectorAll('.sheet:not([hidden]) .go')) b.click(); return 1; })()`);
      await sleep(300);
      return town;
    },
    key: (type, code) => ev(`window.dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', bubbles: true })); 1`),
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
