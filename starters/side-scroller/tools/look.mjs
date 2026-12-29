// Pictures of the game, taken in a browser nobody sees, and every error it met on the way.
//   node tools/look.mjs --out <folder> [--size 1920x1080,3440x1440,915x412] [--port 5211] [--idea other.json] [--file] [--do "<steps>"]
// steps, one after the other with ; between:  shot name | start | at x (stands him there; "at end") | hold right 1.2 | let right | tap jump |
//   strip name 8 0.03 (a movement as a row of cut-outs round him: 8 of them, 0.03 s apart, into <size>-name.png; a fifth word: so many units wide) |
//   run 0.5 (seconds of the game) | live 3 (real seconds, and how many pictures a second) | bot 20 | menu | js <anything>
//   The name is only the picture's: press first, then the strip: "tap jump; strip any-name 8 0.08". Each step says how long it took, as it goes:
//   run, hold and bot go faster than the clock (bot 40 takes about 3 s), but with a live among the steps all of them keep to it (40 s).
// A size under 560 high is a phone on its side: fingers instead of keys. --file: opened off the disk, as a double click does.
// --sound: the sounds and the song are loaded and played too (the hidden browser itself is muted: nobody hears it).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openBrowser, sleep } from './browser.mjs';
import { serve } from './serve.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, port = Number(arg('port', 5211)), out = resolve(arg('out', join(root, 'pictures'))), disk = process.argv.includes('--file'), live = /\b(live)\b/.test(arg('do', ''));
const steps = arg('do', 'shot title; start; run 0.6; shot start; at 0.3; shot third; at 0.6; shot two-thirds; at end; shot end').split(';').map((s) => s.trim()).filter(Boolean), KEY = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', jump: 'KeyD', strike: 'KeyA', menu: 'Escape', again: 'KeyR' };
mkdirSync(out, { recursive: true }); const server = disk ? null : await serve(port), b = await openBrowser(); let bad = 0;
try {
  for (const size of arg('size', '1920x1080,3440x1440,915x412').split(',')) {
    const [w, h] = size.split('x').map(Number); await b.size(w, h, h < 560); const q = '?drive=' + (live ? 0 : 1) + (process.argv.includes('--sound') ? '' : '&mute=1');
    if (arg('idea')) await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__TRY = ${readFileSync(arg('idea'), 'utf8')}; { const f0 = window.fetch; window.fetch = (u, o) => String(u).includes('game.json') ? Promise.resolve(new Response(JSON.stringify(window.__TRY))) : f0(u, o); }` });
    const t0 = Date.now(); await b.open((disk ? pathToFileURL(join(root, 'index.html')).href : `http://localhost:${port}/`) + q); console.log(size + ': there after ' + (Date.now() - t0) + ' ms');
    const run = async (s) => { if (live) await sleep(s * 1000); else await b.ev(`Loop.step(${Math.max(1, Math.round(s * 60))}); 1`); };
    for (const s of steps) {
      const [what, a, c] = s.split(/\s+/), t1 = Date.now(), said = []; process.stdout.write('  ' + s.slice(0, 70) + ' ...');
      if (what === 'shot') { await run(0.02); await sleep(350); await b.shot(join(out, `${size}-${a}.png`)); }
      else if (what === 'strip') { const [many, every, units] = [Number(c), Number(s.split(/\s+/)[3]), Number(s.split(/\s+/)[4] || 62)]; writeFileSync(join(out, `${size}-${a}.png`), Buffer.from(String(await b.ev(`(() => { const cv = document.getElementById('game'), u = Loop.scale, w = Math.round(${units} * u), hh = Math.round(56 * u), across = Math.min(${many}, Math.max(1, Math.floor(1900 / w))), sheet = document.createElement('canvas'); sheet.width = across * w; sheet.height = Math.ceil(${many} / across) * hh; const g = sheet.getContext('2d'); for (let i = 0; i < ${many}; i++) { Loop.step(1, 1 / ${every}); const h = Game.play.hero, x = (Loop.view.w / 2 + h.x - Game.cam.x) * u - w / 2, y = (Loop.view.h * 0.74 + h.y - Game.cam.y - 44) * u; g.drawImage(cv, x, y, w, hh, (i % across) * w, Math.floor(i / across) * hh, w, hh); } return sheet.toDataURL('image/png').split(',')[1]; })()`)), 'base64')); }
      else if (what === 'start') { await b.ev('Game.start(); 1'); await run(0.05); await sleep(300); }
      else if (what === 'at') { await b.ev(`(() => { const p = Game.play, x = ${a === 'end' ? 'p.stage.out ? p.stage.out.x - 40 : p.stage.w - 60' : a <= 1 ? `Math.min(p.stage.w - 60, p.stage.w * ${a})` : a}, on = p.stage.holds.filter((h) => !h.ladder && h.x1 < x && h.x2 > x).sort((m, n) => m.y1 - n.y1)[0], near = on || p.stage.holds[0]; p.hero.x = on ? x : near.x1 + 20; p.hero.y = Stage.yAt(near, p.hero.x); p.hero.vy = p.hero.vx = 0; p.hero.grace = 2; p.hero.hp = p.hero.hpMax; Hero.keep(p.hero); return 1; })()`); await run(0.9); }
      else if (what === 'hold') { await b.key(KEY[a], true); await run(Number(c || 0.5)); }
      else if (what === 'let') await b.key(KEY[a], false);
      else if (what === 'tap') { await b.key(KEY[a], true); await run(0.03); await b.key(KEY[a], false); }
      else if (what === 'run') await run(Number(a));
      else if (what === 'live') { const n0 = await b.ev('Loop.frames'); await sleep(Number(a) * 1000); said.push(Math.round(((await b.ev('Loop.frames')) - n0) / Number(a)) + ' pictures a second; ' + String(await b.ev(`Log.frameText()`)).split('\n').slice(-2).join('; ')); }
      else if (what === 'bot') { await b.ev(`(() => { const r = Bot.make(Game.play), step = r.step; window.__bot = r; const s0 = Play.step; Play.step = (p, i) => { if (p === Game.play) { r.step(); return s0(p, r.input); } return s0(p, i); }; window.__unbot = () => { Play.step = s0; }; return 1; })()`); await run(Number(a)); await b.ev('window.__unbot(); 1'); }
      else if (what === 'menu') { await b.key('Escape', true); await run(0.05); await b.key('Escape', false); await run(0.05); }
      else if (what === 'js') said.push(String(JSON.stringify(await b.ev(s.slice(3)))));
      else said.push('!! not a step');
      console.log(' ' + ((Date.now() - t1) / 1000).toFixed(1) + ' s' + said.map((q) => '  ' + q).join(''));
    }
    const d = await b.ev('Game.debug()'); console.log('  ' + JSON.stringify(d)); bad += d ? d.errors : 1;
  }
} catch (e) { console.log('!! ' + e.message); bad++; }
const errors = b.errors.splice(0); if (errors.length) { bad++; console.log('!! errors: ' + [...new Set(errors)].slice(0, 8).join('\n   ')); } else console.log('no error in the page');
const left = await b.close(); if (server) { server.closeAllConnections(); server.close(); } console.log('pictures in ' + out + '; hidden browsers of this run left: ' + left + (server ? '; the server on ' + port + ' is shut' : '')); process.exit(bad ? 1 : 0);
