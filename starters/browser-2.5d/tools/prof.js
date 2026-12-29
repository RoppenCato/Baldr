// Where a frame's time goes: every function of every src file timed in the running game, in a browser nobody sees (from Skargard's tools/prof.js, 2026-11-30).
//   node tools/prof.js --scene many --seconds 4 --size 3440x1440 [--keys KeyD,ShiftLeft] [--top 25]
// own: a function's own time; with: what it calls included; both in ms a picture. The clock itself costs a little a call, so a function called a thousand times a
// picture reads dearer than it is: check a mending with tools/look.js --keys, on the plain page. It is the script's time; what the card draws afterwards is not in it.
const fs = require('fs'), path = require('path'), { open, args, sleep, root } = require('./browser.js'), o = args(), page = 'prof.tmp.html';
const TIMER = 'var __P = {}, __at = null; function __W(n, f) { var r = __P[n] = { n: 0, own: 0, all: 0 }; return function () { var up = __at, me = { in: 0 }, t = performance.now(), d; __at = me; try { return f.apply(this, arguments); } finally { d = performance.now() - t; __at = up; r.n++; r.all += d; r.own += d - me.in; if (up) up.in += d; } }; }';
let names = 0; const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="(src\/[^"]+)"><\/script>/g, (m, f) => {
  const s = fs.readFileSync(path.join(root, f), 'utf8'), mod = (/^var ([A-Z]\w*) = \(function \(\) \{/m.exec(s) || [])[1]; if (!mod) return m;
  const fns = [...s.matchAll(/^  function ([A-Za-z_$][\w$]*)\s*\(/gm)].map(q => q[1]).filter(n => n !== 'need' && !(mod === 'Loop' && (n === 'run' || n === 'start'))); names += fns.length;      /* a function* is left alone: its time is in the one that steps it */
  return '<script>' + s.replace(/^(var [A-Z]\w* = \(function \(\) \{)/m, (q) => q + ' ' + fns.map(n => n + ' = __W("' + mod + '.' + n + '", ' + n + ');').join(' ')) + '</script>'; }).replace('<script src="release.js">', '<script>' + TIMER + '</script>\n<script src="release.js">');
fs.writeFileSync(path.join(root, page), html);
(async () => {
  let b, bad = 0; try {
    b = await open({ size: o.size || '3440x1440', port: o.port, browser: o.browser }); await b.go('?mute=1&scene=' + (o.scene || 'start'), page); await sleep(2500); const keys = (o.keys || 'KeyD').split(',');
    for (const k of keys) await b.key(k, true); await b.ev('for (var k in __P) __P[k].n = __P[k].own = __P[k].all = 0; window.__n = Loop.frames; window.__t = performance.now(); 0'); await sleep(1000 * Number(o.seconds || 4));
    const r = await b.ev('({ n: Loop.frames - __n, ms: performance.now() - __t, p: __P })'); for (const k of keys) await b.key(k, false); const l = Object.entries(r.p).filter(q => q[1].n).sort((x, y) => y[1].own - x[1].own), all = l.reduce((s, q) => s + q[1].own, 0) / r.n;
    console.log((o.scene || 'start') + ', ' + (o.size || '3440x1440') + ': ' + r.n + ' pictures in ' + (r.ms / 1000).toFixed(1) + ' s, ' + all.toFixed(2) + ' ms of script each, ' + names + ' functions timed\n    own    with   calls'); l.slice(0, Number(o.top || 20)).forEach(([k, q]) => console.log((q.own / r.n).toFixed(3).padStart(7) + (q.all / r.n).toFixed(3).padStart(8) + (q.n / r.n).toFixed(1).padStart(8) + '  ' + k)); bad = b.errors.length; if (bad) console.log('!! ' + b.errors.slice(0, 3).join('\n'));
  } catch (e) { bad = 1; console.log('!! ' + e.message); } finally { fs.rmSync(path.join(root, page), { force: true }); if (b) console.log('browsers left running: ' + await b.close()); process.exit(bad ? 1 : 0); }
})();
