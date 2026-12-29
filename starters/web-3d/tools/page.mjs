// What holds for any page, whatever its game is: npm run check begins here (tools/check.mjs adds what the hero can do). At each size it opens the page, begins it with a real
// press, sees that every button on the glass is the topmost where it lies and wide enough for a thumb, lets the bot play, times the pictures, opens the menu and reaches for all in it,
// plays one game to its end, and keeps pictures of it all in shots/.
//
// The page gives, in window.dev:
//   ready     true when it stands                    errors   a list: what went wrong          step(n)   n steps of the rules and one picture; gives told()
//   told()    { state: 'on' | 'won' | 'lost', t }     frames()  { fps, middle, slow, worst }     bot(skill)  plays by itself; bot(null): stops
// and takes ?vol=0 (silent), ?fresh=1 (forgets the save) and ?drive=1 (stands still until step() is called). What it calls its buttons is given to checkPage: `at`.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, readArgs, sleep } from './browser.mjs';

/** Is each thing that can be pressed the topmost where it lies, big enough for a thumb, and clear of the others? */
const buttons = (game) => `(() => {
  const list = [...document.querySelectorAll(${JSON.stringify(`${game} button`)})].map((b) => [b, b.dataset.k || b.id || b.textContent.trim()]);
  const H = [...document.body.children].find((e) => e.shadowRoot), own = H?.shadowRoot.querySelector('.b'); if (own && getComputedStyle(own).display !== 'none') list.push([own, 'report']);
  return list.map(([b, name]) => {
    const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') return null;
    const x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y), top = t === H && H ? H.shadowRoot.elementFromPoint(x, y) : t;
    return { name, x: Math.round(x), y: Math.round(y), w: Math.round(Math.min(r.width, r.height)), ok: !!top && (top === b || b.contains(top)), in: x > 0 && y > 0 && x < innerWidth && y < innerHeight };
  }).filter(Boolean); })()`;
const reach = (boards) => `(async () => {
  const out = []; for (const e of document.querySelectorAll(${JSON.stringify(`${boards} button, ${boards} input`)})) {
    e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 15)); const r = e.getBoundingClientRect();
    const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (t !== e && !e.contains(t)) out.push(e.textContent || e.ariaLabel);
  } return out; })()`;

/**
 * Looks at the page at every size. at: the names of its things (null: it has none). own({ b, say, list, size }): what this game's own keys and buttons do, once it runs.
 * Ends the program: 0 when all is as it should be.
 */
export async function checkPage({ own = null, at = {} } = {}) {
  const A = { game: '#game', first: '[data-first]', boards: '#boards', menu: '#open', ...at }, root = fileURLToPath(new URL('..', import.meta.url)), { flag, opt } = readArgs();
  const port = /port:\s*(\d+)/.exec(readFileSync(join(root, 'vite.config.js'), 'utf8'))[1], url = opt('url', `http://localhost:${port}`).replace(/\/$/, '');
  const out = resolve(opt('out', join(root, 'shots'))), sizes = opt('size', '3440x1440,412x915,915x412').split(','), game = join(root, 'data/game.json'),
    idea = opt('idea', '');
  let faults = 0, server = null, kept = null; mkdirSync(out, { recursive: true });
  const say = (ok, words) => { if (!ok) faults++; console.log(`  ${ok ? 'ok   ' : 'FAULT'} ${words}`); };
  const answers = async () => { try { return (await fetch(url)).ok; } catch { return false; } };
  const tidy = () => { server?.kill(); if (kept) { writeFileSync(game, kept); kept = null; } }; process.on('exit', tidy); process.on('SIGINT', () => process.exit(1));

  if (idea) { kept = readFileSync(game); copyFileSync(resolve(idea), game); }
  if (!(await answers())) {
    server = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js')], { cwd: root, stdio: 'ignore' });
    for (let i = 0; i < 40 && !(await answers()); i++) await sleep(250);
    if (!(await answers())) { console.log(`Nothing answers at ${url}, and no server could be started: npm install first?`); process.exit(1); }
  } else if (idea) await sleep(700);

  for (const size of sizes) {
    console.log(`\n${size}`); const b = await openBrowser({ size }), t0 = Date.now(), pic = (name) => b.shot(join(out, `${size}-${name}.png`));
    const open = () => b.ev(`!!document.querySelector('${A.boards}')?.dataset.open`), clean = async (when) => {
      const all = [...new Set([...b.errors, ...(await b.ev('dev.errors.slice(0, 3)') || [])])]; say(!all.length, `errors${when}: ${all.slice(0, 3).join(' | ') || 'none'}`);
      say(!b.missing.length, `files that did not come${when}: ${b.missing.map((m) => `${m.file} (${m.why})`).join(', ') || 'none'}`);
    };
    try {
      await b.open(`${url}/?vol=0&fresh=1`); console.log(`       stands after ${((Date.now() - t0) / 1000).toFixed(1)} s`); await sleep(700); await pic('1-first');
      if (A.first) { const p = await b.press(A.first); say(p.ok, `Play: ${p.words}`); await sleep(500); say(!(await open()), 'the game runs'); }
      const list = await b.ev(buttons(A.game));
      for (const q of list) if (!q.ok || !q.in) say(false, `the button "${q.name}" at (${q.x}, ${q.y}) is ${q.in ? 'under something else' : 'outside the picture'}`);
      say(list.every((q) => q.ok && q.in), `${list.length} button(s) on the glass, each the topmost where it lies: ${list.map((q) => q.name).join(', ')}`);
      if (b.phone) {
        const small = list.filter((q) => q.w < 44);
        say(!small.length, `every button is at least 44 points across${small.length ? `; too small: ${small.map((q) => `${q.name} ${q.w}`).join(', ')}` : ''}`);
        const lies = [];
        list.forEach((q, i) => list.slice(i + 1).forEach((r) => {
          const w = Math.hypot(q.x - r.x, q.y - r.y) - (q.w + r.w) / 2; if (w < 2) lies.push(`${q.name} and ${r.name} (${w.toFixed(0)})`);
        }));
        say(!lies.length, `no button lies on another${lies.length ? `: ${lies.join(', ')}` : ''}`);
      }
      if (own) await own({ b, say, list, size });

      await b.ev('dev.bot(0.8); 1'); await sleep(5000); await pic('2-play'); await sleep(4000); const f = await b.ev('dev.frames()');
      console.log(`       ${f.fps} pictures a second (middle ${f.middle} ms, the slowest fiftieth ${f.slow}, worst ${f.worst})`
        + `${f.calls ? `; ${f.calls} calls, ${(f.triangles / 1e6).toFixed(2)} million triangles; ${f.level}${f.scale < 1 ? ` at ${f.scale}` : ''}` : ''}${f.card ? `\n       ${f.card}` : ''}`);
      await pic('3-play'); await b.ev('dev.bot(null); 1');
      if (A.menu && !(await open())) { const m = await b.press(A.menu); say(m.ok, `the menu: ${m.words}`); await sleep(400); await pic('4-menu'); }
      if (A.boards) { const not = await b.ev(reach(A.boards)); say(!not.length, `everything on the menu can be reached${not.length ? `; not: ${not.join(', ')}` : ''}`); }
      await clean('');

      if (!flag('quick')) {
        await b.open(`${url}/?drive=1&fresh=1`); await b.ev('dev.bot(0.8); 1'); let s = null;
        for (let i = 0; i < 90; i++) { s = await b.ev('dev.step(300)'); if (typeof s === 'string' || s.state !== 'on') break; }
        const words = typeof s === 'string' ? s.split('\n')[0] : `${s?.state} after ${s?.t} s${s?.hp === undefined ? '' : `, ${s.hp} health left`}`;
        say(s?.state === 'won' || s?.state === 'lost', `the bot plays it to its end on the page: ${words}`); await b.ev('dev.step(120)'); await sleep(500);
        await pic('5-end'); await clean(' in the whole game');
      }
    } catch (e) { say(false, e.message); } finally { await b.close(); }
  }
  console.log(`\npictures: ${out}\n${faults ? `${faults} FAULT(S)` : 'all as it should be'}`); tidy(); process.exit(faults ? 1 : 0);
}
