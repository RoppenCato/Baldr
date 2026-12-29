// Tries the reports from end to end in a browser without a window, with a made voice instead of a microphone:   node test.mjs voice.wav [out-folder]
// (a voice on Windows, unheard: powershell -c "Add-Type -A System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SetOutputToWaveFile('voice.wav'); $s.Speak('...')")
// Chrome or Edge is started with a fake microphone that plays the file: the real one is never touched.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../report-server.js';

const here = dirname(fileURLToPath(import.meta.url)), voice = resolve(process.argv[2]), out = resolve(process.argv[3] || mkdtempSync(join(tmpdir(), 'reports-out-')));
const work = mkdtempSync(join(tmpdir(), 'reports-try-')), port = 4400 + Math.floor(Math.random() * 400);
let faults = 0;
const want = (ok, x) => { console.log((ok ? '   ok: ' : '!! not so: ') + x); if (!ok) faults++; };
const wait = (s) => new Promise((f) => setTimeout(f, s * 1000));
mkdirSync(join(work, 'site')); mkdirSync(out, { recursive: true });
cpSync(join(here, 'index.html'), join(work, 'site/index.html')); cpSync(join(here, '../report.js'), join(work, 'site/report.js'));
let server = await serve(join(work, 'site'), port, { folder: join(work, 'reports'), words: process.env.WORDS !== '0' });

const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
const chrome = spawn(exe, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  `--use-file-for-fake-audio-capture=${voice}%noloop`, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
let sock, n = 0; const waiting = new Map(), said = [];
const ask = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++n; waiting.set(id, [ok, no]); sock.send(JSON.stringify({ id, method, params, sessionId })); });
try {
  const f = join(work, 'profile/DevToolsActivePort');
  for (let i = 0; i < 80 && !existsSync(f); i++) await wait(0.25);
  await wait(0.3);
  const [p, path] = readFileSync(f, 'utf8').trim().split('\n');
  sock = new WebSocket(`ws://127.0.0.1:${p}${path}`);
  await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = no; });
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else if (m.method === 'Runtime.exceptionThrown') said.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const { targetInfos } = await ask('Target.getTargets');
  const { sessionId: s } = await ask('Target.attachToTarget', { targetId: targetInfos.find((t) => t.type === 'page').targetId, flatten: true });
  const run = async (x) => { const r = await ask('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const key = async () => { for (const type of ['keyDown', 'keyUp']) await ask('Input.dispatchKeyEvent', { type, code: 'KeyN', key: 'n', windowsVirtualKeyCode: 78 }, s); };
  const shot = async (name) => writeFileSync(join(out, name + '.png'), Buffer.from((await ask('Page.captureScreenshot', {}, s)).data, 'base64'));
  await ask('Runtime.enable', {}, s); await ask('Page.enable', {}, s);

  const most = Number(process.env.WORDS ?? 80);      // so many seconds it waits for Whisper; WORDS=0 does not try it
  const long = readFileSync(voice).length / 32000 / (readFileSync(voice).readUInt32LE(24) / 16000);
  console.log(`a voice of ${long.toFixed(1)} s`);
  await ask('Page.navigate', { url: `http://localhost:${port}/` }, s); await wait(5);
  await key(); await wait(2);
  want(await run('!!reports.now'), 'N begins it');
  await shot('while');
  await run(`setTimeout(() => { throw new Error('a fault made by the test') }, 0), 1`);
  await wait(Math.max(4, long + 1));
  want(await run('reports.now.loud > 0.02'), 'it hears the voice');
  await key(); await wait(2.5);
  want(!await run('!!reports.now'), 'and N ends it');
  const folder = join(work, 'reports'), id = existsSync(folder) ? readdirSync(folder)[0] : null;
  want(!!id, 'the server has it');
  if (id) {
    const files = readdirSync(join(folder, id));
    for (const q of ['voice.wav', 'at.jpg', 'end.jpg', 'before_1.jpg', 'while_01.jpg', 'now.save', 'report.json']) want(files.includes(q), q);
    for (const q of files.filter((q) => q.endsWith('.jpg')).slice(0, 3)) cpSync(join(folder, id, q), join(out, q));
    let d; const read = () => { d = JSON.parse(readFileSync(join(folder, id, 'report.json'), 'utf8')); };
    read();
    want(d.trail.length > 10 && d.keys.some((k) => k[1] === 'KeyN') && d.near[0][1] === 'wolf waits', `${d.trail.length} moments of his way, his keys, who was near`);
    want(d.after && d.seconds > 3, `${d.seconds} s, loud ${d.loud}`);
    const t = Date.now();
    while (d.words == null && !d.nowhisper && Date.now() - t < most * 1000) { await wait(1); read(); }
    console.log(`   after ${Math.round((Date.now() - t) / 1000)} s: ${d.words == null ? 'no Whisper here' : JSON.stringify(d.words)}`);
    await wait(2.2);
    await shot('heard');
    writeFileSync(join(folder, id, 'report.json'), JSON.stringify({ ...d, state: 'mended', answer: 'The wolf stops at walls now.' }));
    await run('reports.open(), 1'); await wait(1.2);
    want((await run(`document.querySelector('body > div:last-child, html > div').shadowRoot.querySelector('.l').textContent`)).includes('The wolf stops at walls now.'), 'the answer is seen in the game');
    await shot('page');
    await run(`[...document.querySelector('body > div:last-child, html > div').shadowRoot.querySelectorAll('button')].find((b) => b.textContent === 'It is good').click(), 1`); await wait(0.5);
    read(); want(d.state === 'good', '"It is good" is written down');
    await run('reports.close(), 1');
  }
  // who else asks at the door
  const r = await fetch(`http://localhost:${port}/__report/`); want(r.status === 403, 'without the game\'s own mark the door is shut');
  const r2 = await fetch(`http://localhost:${port}/__report/2026-01-01_00-00-00/..%2f..%2fx.jpg`, { method: 'PUT', headers: { 'x-report': '1' }, body: 'x' }); want(r2.status === 400, 'no name leads out of the folder');
  // no server: it stays in the browser and is saved as one file
  server.closeAllConnections(); await new Promise((f) => server.close(f));
  await key(); await wait(2); await key(); await wait(1.5);
  if (await run(`!document.querySelector('body > div:last-child, html > div').shadowRoot.querySelector('.p').hidden`)) { await shot('write'); await run(`(() => { const q = document.querySelector('body > div:last-child, html > div').shadowRoot; q.querySelector('textarea').value = 'Written, not spoken'; q.querySelector('.p button').click(); })(), 1`); await wait(1.5); }
  const L = await run('reports.all().then((l) => l.map((r) => [r.id, r.sent, Object.keys(r.files).length, r.d.words]))');
  want(L.length === 2 && L[0][1] === false && L[0][2] >= 3, `without a server it is kept in the browser: ${JSON.stringify(L[0])}`);
  writeFileSync(join(out, 'reports.json'), await run('reports.file().then((b) => b.text())'));
  await ask('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 2, mobile: true }, s); await ask('Emulation.setTouchEmulationEnabled', { enabled: true }, s);
  server = await serve(join(work, 'site'), port, { folder: join(work, 'reports'), words: false });
  await ask('Page.reload', {}, s); await wait(3);
  want(readdirSync(folder).length === 2, 'and sent when the server is there again');
  await run('reports.open(), 1'); await wait(1); await shot('phone');
  want(said.filter((x) => !x.includes('made by the test')).length === 0, 'no fault of its own ' + said.filter((x) => !x.includes('made by the test')).join(' | '));
} catch (e) { faults++; console.log('!! ' + e.stack); } finally {
  await ask('Browser.close').catch(() => {}); chrome.kill(); server.close(); await wait(1);
  try { rmSync(work, { recursive: true, force: true }); } catch { /* Windows lets go of it later */ }
}
console.log(`TEST: ${faults ? faults + ' faults' : 'no faults'}   pictures in ${out}`);
process.exit(faults ? 1 : 0);
