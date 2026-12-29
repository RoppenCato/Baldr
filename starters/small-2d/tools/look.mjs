// Named pictures at the phone's size and a wide one, each after a line of js in the page:
//   node tools/look.mjs C:/folder title "dev.skip(9)" doing "dev.press('go'); dev.skip(6)" won "dev.end('won')" [--sizes phone,wide,ultrawide] [--play top] [--idea other.json] [--query seed=3]
// Without names: these three, "first sight, the one thing being done, winning" (concepts/README.md). They are taken one after the other in one page; a
// name beginning with + goes on from the one before, any other starts afresh. Files: phone-title.png, wide-title.png ... (tools/shelf.mjs shows wide-doing).
// In the page: dev.press('go' 'pause' 'on' 'again' 'next' 'home'), dev.skip(seconds) the bot plays on, dev.step(n) n pictures of a sixtieth,
// dev.end('won' | 'lost') the last board, dev.load({...}) another idea, dev.s the state (change it: dev.s.score = 90), dev.L the colours.
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from './eye.mjs';
import { give, listen } from './serve.mjs';
const SIZES = { phone: [412, 915, 2, true], wide: [1920, 1080, 1, false], ultrawide: [3440, 1440, 1, false] }, a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const sizes = opt('sizes', 'phone,wide').split(','), play = opt('play'), idea = opt('idea'), query = opt('query', 'seed=3'), root = resolve(fileURLToPath(import.meta.url), '..', '..'), out = resolve(a.shift() ?? 'shots');
if (!a.length) a.push('title', 'dev.skip(5)', 'doing', "dev.press('go'); dev.step(20); dev.skip(7)", 'won', "dev.press('go'); dev.skip(7); dev.end('won')"); if (a.length % 2 || sizes.some((s) => !SIZES[s])) { console.error(`node tools/look.mjs C:/folder name "js" name "js" ... --sizes ${Object.keys(SIZES).join(',')}`); process.exit(1); }
mkdirSync(out, { recursive: true }); const server = createServer((q, r) => { if (!give(root, q.url, r)) { r.writeHead(404); r.end(); } }), port = await listen(server, 5290), eye = await open({ width: 412, height: 915, dpr: 2 }), url = `http://127.0.0.1:${port}/?mute=1&drive=1&${query}${play ? `&play=${play}` : ''}`;
try {
  for (const z of sizes) { const [w, h, d, touch] = SIZES[z]; await eye.size(w, h, d, touch); for (let i = 0; i < a.length; i += 2) { const on = a[i].startsWith('+') && i > 0, name = a[i].replace(/^\+/, ''); if (!on) { await eye.go(url); await eye.run('localStorage.clear(); 0'); await eye.go(url); /* what the last picture saved is not in this one */ await eye.run(`dev.auto = true; ${idea ? `dev.load(${readFileSync(resolve(idea), 'utf8')});` : ''} ${touch ? 'dev.hands.TOUCH.on = true;' : ''} 0`); } const said = await eye.run(a[i + 1]); await eye.run('dev.step(45); 0'); const f = join(out, `${z}-${name}.png`); await eye.shot(f); console.log(f, said === undefined || said === null ? '' : typeof said === 'object' ? JSON.stringify(said).slice(0, 200) : said); } }
  console.log(`faults: ${eye.faults.length ? eye.faults.join('\n') : 'none'}`);
} finally { console.log(`browsers left: ${await eye.close()}`); server.close(); }
