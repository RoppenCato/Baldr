// Pictures of the title and of play, a phone and two wide windows: node tools/shots.mjs C:/folder [--play top] [--at 9] [--idea other.json]
// Look at them at full size: small ones hide what is poor.
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from './eye.mjs';
import { give, listen } from './serve.mjs';
const a = process.argv.slice(2), opt = (n, d) => (a.includes('--' + n) ? a[a.indexOf('--' + n) + 1] : d), out = resolve(a[0] && !a[0].startsWith('--') ? a[0] : 'shots'), root = resolve(fileURLToPath(import.meta.url), '..', '..'), at = Number(opt('at', 9)), play = opt('play', ''), idea = opt('idea');
mkdirSync(out, { recursive: true }); const server = createServer((q, r) => { if (!give(root, q.url, r)) { r.writeHead(404); r.end(); } }), port = await listen(server, 5290), eye = await open({ width: 412, height: 915, dpr: 2 });
try {
  for (const [name, w, h, d] of [['phone', 412, 915, 2], ['wide', 1920, 1080, 1], ['ultrawide', 3440, 1440, 1]]) {
    await eye.size(w, h, d, name === 'phone'); await eye.go(`http://127.0.0.1:${port}/?mute=1&drive=1&bot=1${play ? `&play=${play}` : ''}`); if (idea) await eye.run(`dev.load(${readFileSync(resolve(idea), 'utf8')})`);
    await eye.run('localStorage.clear(); dev.skip(4); dev.step(90)'); await eye.shot(join(out, `${name}-title.png`)); await eye.run(`dev.auto = true; dev.press('go'); dev.step(20); dev.skip(${at}); dev.step(45)`); await eye.shot(join(out, `${name}-play.png`));
  }
  console.log(`six pictures in ${out}; faults: ${eye.faults.length ? eye.faults.join('\n') : 'none'}`);
} finally { console.log(`browsers left: ${await eye.close()}`); server.close(); }
