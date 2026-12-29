#!/usr/bin/env node
// All concepts on one page, each with its name, its line and a Play button (concepts/README.md, "Several at once"):
//
//   node "C:\dev\Baldr\tools\shelf.mjs" [C:\dev\concepts] [--lan] [--port 5200] [--open]
//
// Those that are plain pages play at once; those that need a build (Vite) play from here once they are built, until then the card says how to start
// them; Godot ones say which file to double click. The folder is read anew at every reload. --lan: phones on the same home network reach it and the
// address for them is printed. Nothing is opened to the internet, nothing outside the folder is given out, nor any reports, saves or hidden files.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { give, homeAddress, listen, show } from '../starters/small-2d/tools/serve.mjs';

const json = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const colour = (c, other) => (/^#[0-9a-f]{3,8}$/i.test(c ?? '') ? c : other);
const PRIVATE = /(^|\/)(reports|saves|recordings|node_modules|\.[^/]*)(\/|$)/i;
const SKY = { meadow: '#63b4e4', dark_forest: '#33566a', desert: '#e0a35c', snow: '#7fa9d2', city: '#7a78b0', workshop: '#8a6647', dungeon: '#343a54', sea: '#17608f', space: '#35245c' };

export function concepts(folder) { // every folder that holds a game: { dir, name, line, starter, play (its address here) | how (lines to type), picture, sky, accent }
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((d) => !d.startsWith('.') && statSync(join(folder, d)).isDirectory()).map((dir) => {
    const at = join(folder, dir), has = (f) => existsSync(join(at, f)), idea = json(join(at, 'concept.json')) ?? json(join(at, 'data', 'game.json')) ?? json(join(at, 'game', 'data', 'game.json')) ?? {}, c = { dir, name: idea.name ?? json(join(at, 'package.json'))?.name ?? dir, line: idea.line ?? '', starter: idea.starter ?? '', when: statSync(at).mtimeMs };
    c.sky = colour([idea.look?.sky].flat()[0], SKY[idea.world?.kind] ?? '#4d6a8c'); c.accent = colour(idea.look?.accent, '#ffc857');
    c.picture = ['shots/wide-doing.png', 'shots/wide-play.png', 'pictures/wide-play.png', 'picture.png', 'preview.png'].find(has);
    const vite = has('vite.config.js') || has('vite.config.ts'), built = has('dist/index.html') && !/(src|href)="\/(?!\/)/.test(readFileSync(join(at, 'dist', 'index.html'), 'utf8')); // a build that asks for "/assets" only runs from an address of its own
    if (has('game/project.godot') || has('project.godot')) c.how = [has('Play.bat') ? `"${join(at, 'Play.bat')}"` : `open the project in Godot: ${at}`]; else if (vite && built) c.play = `${encodeURIComponent(dir)}/dist/`; else if (vite) c.how = [`cd /d "${at}"`, ...(has('node_modules') ? [] : ['npm install']), 'npm run build', '(then it plays from here; or npm run dev)']; else if (has('index.html')) c.play = `${encodeURIComponent(dir)}/`; else return null;
    c.kind = c.how && !vite ? 'Godot, on the computer' : vite && !built ? 'needs a build' : 'plays here'; return c;
  }).filter(Boolean).sort((a, b) => b.when - a.when);
}
export const page = (folder, list) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Concepts</title><style>
:root { color-scheme: dark; --line: #14161f; } * { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; background: linear-gradient(#262b3d, #171a26 60%); color: #fff8ea; font: 500 1rem/1.45 "Trebuchet MS", "Segoe UI", Roboto, system-ui, sans-serif; padding: clamp(1rem, 3vw, 3rem); }
header { display: flex; flex-wrap: wrap; align-items: baseline; gap: .2rem 1rem; margin-bottom: 1.4rem; } h1 { margin: 0; font-size: clamp(1.7rem, 4vw, 2.6rem); } header span { opacity: .65; }
main { display: grid; gap: 1.2rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); max-width: 110rem; }
article { display: flex; flex-direction: column; overflow: hidden; border: 3px solid var(--line); border-radius: 18px; background: #2b3146; box-shadow: 0 6px 0 rgba(0,0,0,.25); }
.view { height: 10.5rem; background: radial-gradient(circle at 72% 30%, var(--accent) 0 1.5rem, transparent 1.6rem), linear-gradient(var(--sky), color-mix(in srgb, var(--sky), #fff 55%)); background-size: cover; background-position: center; border-bottom: 3px solid var(--line); }
.in { display: flex; flex-direction: column; flex: 1; gap: .55rem; padding: 1rem 1.1rem 1.1rem; } h2 { margin: 0; font-size: 1.3rem; line-height: 1.2; } p { margin: 0; opacity: .88; } small { opacity: .6; margin-top: auto; }
a.play { display: block; text-align: center; text-decoration: none; font-weight: 800; font-size: 1.15rem; padding: .7rem; border-radius: 13px; border: 3px solid var(--line); background: var(--accent); color: #1c1a20; box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); }
a.play:hover, a.play:focus-visible { filter: brightness(1.1); outline: 3px solid #fff; outline-offset: 2px; } pre { margin: 0; padding: .6rem .75rem; border-radius: 10px; background: #1b1f2d; white-space: pre-wrap; overflow-wrap: anywhere; font: 500 .84rem/1.5 Consolas, monospace; user-select: all; }
</style></head><body><header><h1>Concepts</h1><span>${list.length} in ${esc(basename(folder))}</span></header><main>${list.map((c) => `<article style="--sky:${c.sky};--accent:${c.accent}"><div class="view"${c.picture ? ` style="background-image:url('${encodeURIComponent(c.dir)}/${c.picture}')"` : ''}></div><div class="in"><h2>${esc(c.name)}</h2><p>${esc(c.line)}</p><small>${esc([c.starter, c.kind].filter(Boolean).join(', '))}</small>${c.play ? `<a class="play" href="${c.play}">Play</a>` : `<pre>${c.how.map(esc).join('\n')}</pre>`}</div></article>`).join('') || '<p>Nothing here yet: tools/concept.mjs makes one.</p>'}</main></body></html>`;
export function serve(folder) {
  return createServer((req, res) => {
    let path; try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { path = '/..'; }
    if (path === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(page(folder, concepts(folder))); return; }
    const at = resolve(folder, '.' + path); if (!PRIVATE.test(path) && at.startsWith(folder + sep) && !path.endsWith('/') && existsSync(at) && statSync(at).isDirectory()) { res.writeHead(302, { location: encodeURI(path) + '/' }); res.end(); return; }
    if (PRIVATE.test(path) || !give(folder, req.url, res)) { res.writeHead(404); res.end('not here'); }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf('--port'), lan = args.includes('--lan'), folder = resolve(args.find((a, n) => !a.startsWith('--') && n !== i + 1 || (i < 0 && !a.startsWith('--'))) ?? 'C:/dev/concepts');
  if (!existsSync(folder)) { console.error(`no folder ${folder}: tools/concept.mjs makes the first concept`); process.exit(1); }
  const port = await listen(serve(folder), i < 0 ? 5200 : Number(args[i + 1]), lan), list = concepts(folder);
  console.log(`http://localhost:${port}/     ${list.length} concepts of ${basename(folder)}: ${list.map((c) => c.name).join(', ')}`);
  if (lan) console.log(homeAddress() ? `http://${homeAddress()}:${port}/     on a phone in the same home network (Windows may ask once whether Node may be reached: yes for private networks)` : 'no home network found');
  if (args.includes('--open')) show(`http://localhost:${port}/`);
}
