// A browser nobody sees, driven over its debugging port: for what the browser pane cannot do (a service worker, real touches,
// frames while hidden). It uses the Edge or Chrome that is on the computer; nothing is installed or downloaded.
//
//   const browser = await startBrowser();                 // its own empty profile, gone when it is closed
//   const tab = await browser.open('http://localhost:4195/?mute=1');
//   await tab.until('window.dev?.ready()', 15000); await tab.shot('one.png'); await browser.close();
//
// Sound is off, and nothing else on the computer is touched: only processes that hold this run's own profile are stopped.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const PLACES = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

/** `size` in points, `scale` pixels to a point: 412 by 915 at 2 is Robin's phone as the game draws it. */
export async function startBrowser({ size = [412, 915], scale = 2 } = {}) {
  const program = PLACES.find((p) => p && existsSync(p));
  if (!program) throw new Error('No Edge or Chrome found: set BROWSER_PATH to one.');
  const profile = mkdtempSync(join(tmpdir(), 'baldr-browser-'));
  let wire = null;

  const start = async () => {
    rmSync(join(profile, 'DevToolsActivePort'), { force: true });
    // Port 0: the browser picks a free one and writes it down. So two runs never meet.
    spawn(program, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-sync', 'about:blank'], { stdio: 'ignore' }).unref();
    for (let i = 0; i < 80; i++) {
      await sleep(250);
      try {
        const [port, path] = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n');
        wire = await connect(`ws://127.0.0.1:${port}${path}`);
        wire.port = port;
        return;
      } catch {
        // Not up yet.
      }
    }
    throw new Error('The browser did not answer.');
  };

  const stop = async () => {
    await Promise.race([wire?.send('Browser.close').catch(() => undefined), sleep(2000)]);
    await sleep(500);
    for (const pid of holding(basename(profile))) spawnSync(process.platform === 'win32' ? 'taskkill' : 'kill', process.platform === 'win32' ? ['/PID', pid, '/T', '/F'] : ['-9', pid], { stdio: 'ignore' });
  };

  await start();
  return {
    /** A new tab, as when the installed game is started: nothing remembered but what the profile keeps. */
    async open(url) {
      const { targetId } = await wire.send('Target.createTarget', { url: 'about:blank' });
      const page = await connect(`ws://127.0.0.1:${wire.port}/devtools/page/${targetId}`);
      const tab = makeTab(page, () => wire.send('Target.closeTarget', { targetId }));
      for (const d of ['Page', 'Runtime', 'Log', 'Network']) await page.send(`${d}.enable`);
      await page.send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: scale, mobile: true });
      await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      if (url) await tab.go(url);
      return tab;
    },
    /** Shut and started again with the same profile, as a phone that was off. */
    async restart() {
      await stop();
      await start();
    },
    async close() {
      await stop();
      for (let i = 0; i < 10; i++) {
        try {
          rmSync(profile, { recursive: true, force: true });
          break;
        } catch {
          await sleep(300);
        }
      }
      const left = holding(basename(profile)).length;
      console.log(left ? `NOTE: ${left} processes of the hidden browser are still running` : 'the hidden browser is closed, nothing of it is left running');
    },
  };
}

/** The processes with this run's profile in their command line. (Edge starts itself again under another id: killing the one that was started is not enough; MrDriver.) */
function holding(name) {
  const out =
    process.platform === 'win32'
      ? spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -match '${name}' } | ForEach-Object { $_.ProcessId }`], { encoding: 'utf8' })
      : spawnSync('pgrep', ['-f', name], { encoding: 'utf8' });
  return String(out.stdout ?? '').split(/\s+/).filter(Boolean);
}

async function connect(address) {
  const ws = new WebSocket(address);
  await new Promise((done, failed) => {
    ws.addEventListener('open', done);
    ws.addEventListener('error', () => failed(new Error(`no answer at ${address}`)));
  });
  let id = 0;
  const waiting = new Map();
  const heard = [];
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (!d.id) return heard.forEach((f) => f(d.method, d.params));
    const { done, failed } = waiting.get(d.id);
    waiting.delete(d.id);
    if (d.error) failed(new Error(d.error.message));
    else done(d.result);
  });
  ws.addEventListener('close', () => waiting.forEach(({ failed }) => failed(new Error('the tab is closed'))));
  return {
    send: (method, params = {}) =>
      new Promise((done, failed) => {
        waiting.set(++id, { done, failed });
        ws.send(JSON.stringify({ id, method, params }));
      }),
    on: (f) => heard.push(f),
  };
}

function makeTab(page, shut) {
  const tab = {
    /** Errors the page made, and how often it was loaded: 2 is one reload. */
    errors: [],
    loads: 0,
    send: page.send,
    go: (url) => page.send('Page.navigate', { url }),
    async eval(code) {
      const r = await page.send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    /** Waits until the code gives something true, and gives it; null when the time is up. The page may reload meanwhile. */
    async until(code, ms = 15000) {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
        const value = await tab.eval(code).catch(() => null);
        if (value) return value;
      }
      return null;
    },
    async shot(file) {
      const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(file, Buffer.from(data, 'base64'));
    },
    /** Fingers: touch('touchStart', [{ x, y, id }]), 'touchMove'; 'touchEnd' with those that lift, [] for all. */
    touch: (type, fingers) => page.send('Input.dispatchTouchEvent', { type, touchPoints: fingers }),
    async tap(x, y, ms = 60) {
      await tab.touch('touchStart', [{ x, y, id: 1 }]);
      await sleep(ms);
      await tab.touch('touchEnd', []);
    },
    close: () => shut().catch(() => undefined),
  };
  page.on((method, p) => {
    if (method === 'Page.frameNavigated' && !p.frame.parentId && p.frame.url !== 'about:blank') tab.loads += 1;
    if (method === 'Runtime.exceptionThrown') tab.errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && p.type === 'error') tab.errors.push(p.args.map((a) => a.value ?? a.description).join(' '));
  });
  return tab;
}
