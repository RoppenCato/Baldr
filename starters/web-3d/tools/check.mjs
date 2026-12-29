// The real page, looked at by a browser nobody sees: npm run check
// At each size it opens the game, begins it with a real press, presses every button that is on the glass (what lies on top there must be the button itself), pulls the stick, lets the
// bot fight, times the pictures, opens the menu, plays one game to its end, and keeps pictures of it all in shots/. Any fault: it says so and ends with 1.
//
//   npm run check                              a wide screen (3440x1440), a phone upright (412x915) and lying (915x412)
//   npm run check -- --size 1920x1080          one size       --url http://localhost:5190   another address       --out C:/folder   where the pictures go
//   npm run check -- --idea path/to/idea.json  that idea instead of data/game.json (which is put back afterwards)
//   npm run check -- --quick                   without the game to its end
// It uses the running dev server, or starts one of its own and stops it. Without a graphics card the times are worth nothing; the faults still are.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, readArgs, sleep } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), { flag, opt } = readArgs(), port = /port:\s*(\d+)/.exec(readFileSync(join(root, 'vite.config.js'), 'utf8'))[1];
const url = opt('url', `http://localhost:${port}`).replace(/\/$/, ''), out = resolve(opt('out', join(root, 'shots'))), sizes = opt('size', '3440x1440,412x915,915x412').split(','), game = join(root, 'data/game.json'), idea = opt('idea', '');
mkdirSync(out, { recursive: true }); let faults = 0, server = null, kept = null; const say = (ok, words) => { if (!ok) faults++; console.log(`  ${ok ? 'ok   ' : 'FAULT'} ${words}`); };
const answers = async () => { try { return (await fetch(url)).ok; } catch { return false; } };
const tidy = () => { server?.kill(); if (kept) { writeFileSync(game, kept); kept = null; } }; process.on('exit', tidy); process.on('SIGINT', () => process.exit(1));

if (idea) { kept = readFileSync(game); copyFileSync(resolve(idea), game); }
if (!(await answers())) { server = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js')], { cwd: root, stdio: 'ignore' }); for (let i = 0; i < 40 && !(await answers()); i++) await sleep(250); if (!(await answers())) { console.log(`Nothing answers at ${url}, and no server could be started: npm install first?`); process.exit(1); } } else if (idea) await sleep(700);

/** Is each thing that can be pressed the topmost where it lies, big enough for a thumb, and clear of the others? */
const BUTTONS = `(() => { const list = [...document.querySelectorAll('#game button')].map((b) => [b, b.dataset.k || b.id || b.textContent.trim()]), H = [...document.body.children].find((e) => e.shadowRoot), r_ = H?.shadowRoot.querySelector('.b'); if (r_ && getComputedStyle(r_).display !== 'none') list.push([r_, 'report']);
  return list.map(([b, name]) => { const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') return null; const x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y), top = t === H && H ? H.shadowRoot.elementFromPoint(x, y) : t; return { name, x: Math.round(x), y: Math.round(y), w: Math.round(Math.min(r.width, r.height)), box: [r.left, r.top, r.right, r.bottom], ok: !!top && (top === b || b.contains(top)), in: x > 0 && y > 0 && x < innerWidth && y < innerHeight }; }).filter(Boolean); })()`;

for (const size of sizes) {
  console.log(`\n${size}`); const b = await openBrowser({ size }), t0 = Date.now(), pic = async (name) => { await b.shot(join(out, `${size}-${name}.png`)); };
  try {
    await b.open(`${url}/?vol=0&fresh=1`); console.log(`       stands after ${((Date.now() - t0) / 1000).toFixed(1)} s`); await sleep(700); await pic('1-first');
    const p = await b.press('[data-first]'); say(p.ok, `Play: ${p.words}`); await sleep(500); say(await b.ev(`!document.querySelector('#boards').dataset.open`), 'the game runs');
    const list = await b.ev(BUTTONS); for (const q of list) if (!q.ok || !q.in) say(false, `the button "${q.name}" at (${q.x}, ${q.y}) is ${q.in ? 'under something else' : 'outside the picture'}`); say(list.length > 0 && list.every((q) => q.ok && q.in), `${list.length} button(s) on the glass, each the topmost where it lies: ${list.map((q) => q.name).join(', ')}`);
    if (b.phone) {
      const small = list.filter((q) => q.w < 44); say(!small.length, `every button is at least 44 points across${small.length ? `; too small: ${small.map((q) => `${q.name} ${q.w}`).join(', ')}` : ''}`);
      const lies = []; list.forEach((q, i) => list.slice(i + 1).forEach((r) => { const w = Math.hypot(q.x - r.x, q.y - r.y) - (q.w + r.w) / 2; if (w < 2) lies.push(`${q.name} and ${r.name} (${w.toFixed(0)})`); })); say(!lies.length, `no button lies on another${lies.length ? `: ${lies.join(', ')}` : ''}`);
      const [w, h] = size.split('x').map(Number), from = await b.ev('dev.G.hero.p.slice()'); await b.finger('touchStart', [[w * 0.2, h * 0.75]]); await b.finger('touchMove', [[w * 0.2, h * 0.75 - 40]]); await sleep(900); await b.finger('touchEnd'); const to = await b.ev('dev.G.hero.p.slice()'), far = Math.hypot(to[0] - from[0], to[2] - from[2]); say(far > 1.5, `the stick: he went ${far.toFixed(1)} m in 0.9 s`);
      const yaw = await b.ev('dev.eye.yaw'); await b.finger('touchStart', [[w * 0.6, h * 0.3]]); await b.finger('touchMove', [[w * 0.6 + 60, h * 0.3]]); await sleep(120); await b.finger('touchEnd'); say(Math.abs((await b.ev('dev.eye.yaw')) - yaw) > 0.1, 'a finger over the picture turns the view');
      for (const [k, sees] of [['strike', '!!dev.G.hero.act'], ['guard', 'dev.G.hero.guard > 0'], ['jump', '!dev.G.hero.ground'], ['dodge', '!!dev.G.hero.dash'], ['sneak', 'dev.G.hero.sneaks']]) { const q = list.find((e) => e.name === k); if (!q) continue; await sleep(650); await b.finger('touchStart', [[q.x, q.y]]); let did = false; for (let i = 0; i < 12 && !did; i++) { await sleep(25); did = await b.ev(sees); } await b.finger('touchEnd'); say(did === true, `a thumb on "${k}"`); if (k === 'sneak') { await b.finger('touchStart', [[q.x, q.y]]); await b.finger('touchEnd'); } }
    } else {
      const from = await b.ev('dev.G.hero.p.slice()'); await b.key('keydown', 'KeyW'); await sleep(900); await b.key('keyup', 'KeyW'); const to = await b.ev('dev.G.hero.p.slice()'), far = Math.hypot(to[0] - from[0], to[2] - from[2]); say(far > 1.5, `W: he went ${far.toFixed(1)} m in 0.9 s`); await sleep(500);
      const still = await b.ev('(async () => { const a = [dev.eye.yaw, dev.eye.pitch]; await new Promise((r) => setTimeout(r, 400)); return Math.abs(dev.eye.yaw - a[0]) + Math.abs(dev.eye.pitch - a[1]); })()'); say(still === 0, 'the view stands still while nobody turns it');
    }
    await b.ev('dev.bot(0.8); 1'); await sleep(5000); await pic('2-play'); await sleep(4000); const f = await b.ev('dev.frames()'); console.log(`       ${f.fps} pictures a second (middle ${f.middle} ms, the slowest fiftieth ${f.slow}, worst ${f.worst}); ${f.calls} calls, ${(f.triangles / 1e6).toFixed(2)} million triangles; ${f.level}${f.scale < 1 ? ` at ${f.scale}` : ''}\n       ${f.card}`); await pic('3-play');
    await b.ev('dev.bot(null); 1'); if (await b.ev(`!document.querySelector('#boards').dataset.open`)) { const m = await b.press('#open'); say(m.ok, `the menu: ${m.words}`); await sleep(400); await pic('4-menu'); }
    const inMenu = (await b.ev(`(async () => { const out = []; for (const e of document.querySelectorAll('#boards button, #boards input')) { e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 15)); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (t !== e && !e.contains(t)) out.push(e.textContent || e.ariaLabel); } return out; })()`)); say(!inMenu.length, `everything on the menu can be reached${inMenu.length ? `; not: ${inMenu.join(', ')}` : ''}`);
    say(!b.errors.length && !(await b.ev('dev.errors.length')), `errors: ${b.errors.length ? b.errors.slice(0, 3).join(' | ') : 'none'}`);
    if (!flag('quick')) { await b.open(`${url}/?drive=1&fresh=1`); await b.ev('dev.bot(0.8); 1'); let s = null; for (let i = 0; i < 90; i++) { s = await b.ev('dev.step(300)'); if (typeof s === 'string' || s.state !== 'on') break; } say(s?.state === 'won' || s?.state === 'lost', `the bot plays it to its end on the page: ${typeof s === 'string' ? s.split('\n')[0] : `${s.state} after ${s.t} s, ${s.hp} health left`}`); await b.ev('dev.step(120)'); await sleep(500); await pic('5-end'); say(!b.errors.length, `errors in the whole game: ${b.errors.slice(0, 3).join(' | ') || 'none'}`); }
  } catch (e) { say(false, e.message); } finally { await b.close(); }
}
console.log(`\npictures: ${out}\n${faults ? `${faults} FAULT(S)` : 'all as it should be'}`); tidy(); process.exit(faults ? 1 : 0);
