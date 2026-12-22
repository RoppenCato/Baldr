#!/usr/bin/env node
// build-sound-board: reads library\sounds\ and writes library\sounds.html (a page where every sound can be searched,
// played and its path copied) and library\sounds\index.json (the same list for a script or a studio to read).
// Run it after collect-library.mjs, or after dropping a new pack into library\sounds\<pack>\<set>\ :
//
//   node "C:\dev\2D game template\library\tools\build-sound-board.mjs"
//
// The page uses paths relative to itself, so it works wherever the template is cloned.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LIB = path.join(HERE, '..');
const ROOT = path.join(LIB, 'sounds');
const OUT = path.join(LIB, 'sounds.html');

const GAME_NAME = { survival: 'Survival game', zite: 'Zite' };   // a folder not named here shows under its own name
// What a set is for, in the words Robin would look for. A set not listed goes under "Other (its name)".
const GROUP_OF_SET = {
  ui: 'Menus and interface',
  fight: 'Hits and fighting', 'fight-classes': 'Hits and fighting', combat: 'Hits and fighting', flesh: 'Hits and fighting',
  free: 'Hits and fighting', bow: 'Hits and fighting', robin: 'Hits and fighting', chapter1: 'World, tools and pickups',
  talents: 'Abilities and magic', runes: 'Abilities and magic',
  creatures: 'Creatures', bogglemire: 'Creatures', crown: 'Creatures', forest: 'Creatures', frostcrown: 'Creatures',
  giants: 'Creatures', honeyhill: 'Creatures', kingswood: 'Creatures', pirates: 'Creatures', rootways: 'Creatures',
  ships: 'Boats', weather: 'Weather and water', fishing: 'Fishing', driving: 'Driving', music: 'Music',
};
const MIXED = new Set(['free', 'chapter1', 'flesh']);   // sets that hold sounds of more than one kind: grouped by name first
const GROUP_OF_NAME = [
  [/^(tap|open|close|refuse|equip|level_up|buy|sell|page|click|menu)/, 'Menus and interface'],
  [/^(coin|pickup|chest|potion|chop|clink|treefall|logthud|boxbreak|wave)/, 'World, tools and pickups'],
  [/^(pain_)/, 'Creatures'],
  [/^(hit|heavyhit|swing|cleave|charge|windup|block|raise|parry)/, 'Hits and fighting'],
  [/^(engine|skid|horn|crash|brake|tyre|tire|drive|car)/, 'Driving'],
];
const AUDIO = new Set(['.wav', '.ogg', '.mp3', '.flac']);
const norm = s => s.toLowerCase().replace(/[-\s]+/g, '_');
const squash = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');   // bog-toad, bog_toad and bogtoad are one name

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('_') || e.name === 'ref') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

function usesIn(setDir, setName) {
  // What each sound is for, keyed by its squashed name (with and without the set's prefix). Three places say it:
  // a <name>.json with a "use", a set's own json with { sounds: { name: { label } } }, and a NOTES.md table whose
  // first cell is the `name` and second what it plays for.
  const map = new Map();
  for (const f of fs.readdirSync(setDir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const j = JSON.parse(fs.readFileSync(path.join(setDir, f), 'utf8'));
      if (j && j.sounds && typeof j.sounds === 'object') {
        for (const [n, v] of Object.entries(j.sounds)) if (v && typeof v.label === 'string') map.set(squash(n), v.label);
      }
      if (!j || typeof j.name !== 'string' || typeof j.use !== 'string' || !j.use) continue;
      map.set(squash(j.name), j.use);
      map.set(squash(j.name.replace(new RegExp('^' + setName + '[-_]', 'i'), '')), j.use);
    } catch { /* not a sound's json */ }
  }
  const notes = path.join(setDir, 'NOTES.md');
  if (fs.existsSync(notes)) {
    for (const line of fs.readFileSync(notes, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|/);
      if (m && !map.has(squash(m[1]))) map.set(squash(m[1]), m[2]);
    }
  }
  return map;
}

function spritesIn(setDir) {
  // the base names of files that hold a whole set in one file (a .json beside them has a "spritemap")
  const names = new Set();
  for (const f of walk(setDir)) {
    if (!f.endsWith('.json')) continue;
    try { if (JSON.parse(fs.readFileSync(f, 'utf8')).spritemap) names.add(path.basename(f, '.json')); } catch { /* skip */ }
  }
  return names;
}

function useFor(map, base) {
  const parts = norm(base).split('_');
  for (let drop = 0; drop < Math.min(3, parts.length); drop++) {
    const hit = map.get(squash(parts.slice(drop).join('_')));
    if (hit) return hit;
  }
  return '';
}

const sounds = new Map();   // key -> { game, group, set, name, use, files: [{ label, url, path }] }
function add(game, group, set, name, use, file, label) {
  const key = [game, set, name].join('|');
  if (!sounds.has(key)) sounds.set(key, { game, group, set, name, use, files: [] });
  const rel = path.relative(LIB, file).split(path.sep);
  sounds.get(key).files.push({ label, url: rel.map(encodeURIComponent).join('/'), path: ['library', ...rel].join('\\') });
}

if (fs.existsSync(ROOT)) for (const g of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!g.isDirectory() || g.name.startsWith('_')) continue;
  const game = GAME_NAME[g.name] || g.name;
  for (const s of fs.readdirSync(path.join(ROOT, g.name), { withFileTypes: true })) {
    if (!s.isDirectory() || s.name.startsWith('_')) continue;
    const set = s.name, setDir = path.join(ROOT, g.name, set);
    const uses = usesIn(setDir, set), sprites = spritesIn(setDir);
    for (const f of walk(setDir)) {
      const ext = path.extname(f).toLowerCase();
      if (!AUDIO.has(ext)) continue;
      const base = path.basename(f, ext);
      const m = base.match(/^(.*?)[-_](\d+)$/);
      let name = m ? m[1] : base;
      const whole = /^preview/.test(base) ? 'a tour of this set, every sound in a row'
        : sprites.has(base) ? 'the whole set in one file, for a game to load (the offsets are in ' + base + '.json)' : '';
      if (whole) name = base;
      // no description anywhere: the name itself, read as words ("creature-briar-king-attack" -> "briar king attack")
      const use = whole || useFor(uses, name) || name.replace(/^(creature|ui|fight)[-_]/, '').replace(/[-_]+/g, ' ');
      let group = GROUP_OF_SET[set];
      if (!group || MIXED.has(set)) group = (GROUP_OF_NAME.find(([rx]) => rx.test(norm(name))) || [])[1] || group || 'Other (' + set + ')';
      add(game, group, set, name, use, f, whole ? 'play' : m ? m[2] : '1');
    }
  }
}

const list = [...sounds.values()].sort((a, b) => a.group.localeCompare(b.group) || a.game.localeCompare(b.game) || a.set.localeCompare(b.set) || a.name.localeCompare(b.name));
for (const s of list) s.files.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
const fileCount = list.reduce((n, s) => n + s.files.length, 0);
const built = new Date().toISOString().slice(0, 10);

fs.mkdirSync(ROOT, { recursive: true });
fs.writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify({
  about: 'Every sound in the template\'s library, written by library/tools/build-sound-board.mjs. A path is from the template\'s folder (C:\\dev\\2D game template). Copy a sound, never move or rename it; re-level the copy in the new game.',
  built, sounds: list.map(s => ({ group: s.group, game: s.game, set: s.set, name: s.name, use: s.use, files: s.files.map(f => f.path) })),
}, null, 1) + '\n');

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sound library</title>
<style>
  :root { color-scheme: light dark; --bg: #f6f4ef; --card: #ffffff; --ink: #1f1d1a; --soft: #6b665e; --line: #ddd8cd; --accent: #1f6f5c; --accent-ink: #ffffff; --chip: #ebe7dd; }
  @media (prefers-color-scheme: dark) { :root { --bg: #171614; --card: #201f1c; --ink: #ece8df; --soft: #a39d91; --line: #34322d; --accent: #58b79f; --accent-ink: #10201c; --chip: #2a2824; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.45 "Segoe UI", system-ui, sans-serif; }
  header { position: sticky; top: 0; z-index: 2; background: var(--bg); border-bottom: 1px solid var(--line); padding: 14px 20px 10px; }
  h1 { margin: 0 0 2px; font-size: 20px; }
  .sub { color: var(--soft); font-size: 13px; margin-bottom: 10px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
  input[type=search] { flex: 1 1 260px; min-width: 0; padding: 9px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); font: inherit; }
  select { padding: 9px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); font: inherit; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
  .chip { border: 1px solid var(--line); background: var(--chip); color: var(--ink); border-radius: 999px; padding: 4px 11px; font: inherit; font-size: 13px; cursor: pointer; }
  .chip[aria-pressed=true] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  main { padding: 6px 20px 60px; max-width: 1100px; }
  h2 { font-size: 15px; margin: 22px 0 6px; color: var(--soft); font-weight: 600; }
  .row { display: grid; grid-template-columns: minmax(150px, 240px) 1fr auto; gap: 12px; align-items: center; padding: 7px 10px; background: var(--card); border: 1px solid var(--line); border-radius: 8px; margin-bottom: 5px; }
  .name { font-weight: 600; overflow-wrap: anywhere; }
  .use { color: var(--ink); font-size: 14px; overflow-wrap: anywhere; }
  .btns { display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
  button.play, button.copy { border: 1px solid var(--line); background: var(--chip); color: var(--ink); border-radius: 6px; min-width: 32px; padding: 5px 9px; font: inherit; font-size: 13px; cursor: pointer; }
  button.play:hover, button.copy:hover, .chip:hover { border-color: var(--accent); }
  button.play.on { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .empty { color: var(--soft); padding: 30px 0; }
  @media (max-width: 640px) { .row { grid-template-columns: 1fr; } .btns { justify-content: flex-start; } }
</style>
</head>
<body>
<header>
  <h1>Sound library</h1>
  <div class="sub"><span id="count"></span> &middot; built ${built} &middot; click a number to hear that variation, "path" copies where the file is in the template</div>
  <div class="bar">
    <input id="q" type="search" placeholder="Search: tap, hit, rain, chest, dice, crab..." aria-label="Search sounds" autofocus>
    <select id="game" aria-label="Game"><option value="">All games</option></select>
  </div>
  <div class="chips" id="chips"></div>
</header>
<main>
  <div id="list"></div>
</main>
<script>
const SOUNDS = ${JSON.stringify(list).replace(/</g, '\\u003c')};
const FILES = ${fileCount};
const $ = id => document.getElementById(id);
let group = '', player = null, lit = null;

const groups = [...new Set(SOUNDS.map(s => s.group))];
const games = [...new Set(SOUNDS.map(s => s.game))];
for (const g of games) { const o = document.createElement('option'); o.value = g; o.textContent = g; $('game').appendChild(o); }
function chip(label, value) {
  const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = label;
  b.setAttribute('aria-pressed', String(group === value));
  b.onclick = () => { group = value; drawChips(); draw(); };
  return b;
}
function drawChips() { const c = $('chips'); c.textContent = ''; c.appendChild(chip('Everything', '')); for (const g of groups) c.appendChild(chip(g, g)); }

function play(file, btn) {
  if (player) { player.pause(); player = null; }
  if (lit) lit.classList.remove('on');
  if (lit === btn) { lit = null; return; }
  player = new Audio(file.url); lit = btn; btn.classList.add('on');
  player.onended = player.onerror = () => { btn.classList.remove('on'); if (lit === btn) lit = null; };
  player.play().catch(() => { btn.classList.remove('on'); });
}
function copy(text, btn) {
  const done = () => { const t = btn.textContent; btn.textContent = 'copied'; setTimeout(() => { btn.textContent = t; }, 900); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  function fallback() { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done(); }
}
function draw() {
  const words = $('q').value.toLowerCase().split(/\\s+/).filter(Boolean), game = $('game').value;
  const shown = SOUNDS.filter(s => (!group || s.group === group) && (!game || s.game === game) &&
    words.every(w => (s.name + ' ' + s.use + ' ' + s.set + ' ' + s.group + ' ' + s.game).toLowerCase().includes(w)));
  const list = $('list'); list.textContent = '';
  $('count').textContent = shown.length + ' of ' + SOUNDS.length + ' sounds (' + FILES + ' files)';
  if (!shown.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Nothing matches. Try a shorter word.'; list.appendChild(e); return; }
  let head = '';
  for (const s of shown) {
    const h = s.group + ' \\u00b7 ' + s.game + ' \\u00b7 ' + s.set;
    if (h !== head) { head = h; const el = document.createElement('h2'); el.textContent = h; list.appendChild(el); }
    const row = document.createElement('div'); row.className = 'row';
    const left = document.createElement('div');
    const n = document.createElement('div'); n.className = 'name'; n.textContent = s.name; left.appendChild(n);
    const use = document.createElement('div'); use.className = 'use'; use.textContent = s.use || '';
    const btns = document.createElement('div'); btns.className = 'btns';
    for (const f of s.files) {
      const b = document.createElement('button'); b.className = 'play'; b.type = 'button'; b.textContent = f.label; b.title = f.path;
      b.setAttribute('aria-label', 'Play ' + s.name + ' ' + f.label); b.onclick = () => play(f, b); btns.appendChild(b);
    }
    const c = document.createElement('button'); c.className = 'copy'; c.type = 'button'; c.textContent = 'path'; c.title = 'Copy the path of the first file';
    c.onclick = () => copy(s.files[0].path, c); btns.appendChild(c);
    row.append(left, use, btns); list.appendChild(row);
  }
}
$('q').oninput = draw; $('game').onchange = draw;
drawChips(); draw();

// sounds.html?check : loads one file of each kind and says in the page's title whether this browser can play them
if (location.search === '?check') {
  const all = SOUNDS.flatMap(s => s.files);
  const one = ext => all.find(f => f.url.toLowerCase().endsWith(ext));
  const test = f => new Promise(res => {
    if (!f) return res('none');
    const a = new Audio(); a.preload = 'metadata';
    const t = setTimeout(() => res('timeout'), 6000);
    a.onloadedmetadata = () => { clearTimeout(t); res('ok ' + a.duration.toFixed(2) + 's'); };
    a.onerror = () => { clearTimeout(t); res('error'); };
    a.src = f.url;
  });
  Promise.all(['.wav', '.ogg', '.mp3'].map(e => test(one(e)).then(r => e + ' ' + r))).then(r => { document.title = 'CHECK ' + r.join(' | '); });
}
</script>
</body>
</html>
`;
fs.writeFileSync(OUT, page);
console.log('wrote', OUT, 'and', path.join(ROOT, 'index.json'));
console.log(list.length, 'sounds,', fileCount, 'files');
const byGroup = {};
for (const s of list) byGroup[s.group] = (byGroup[s.group] || 0) + 1;
for (const [g, n] of Object.entries(byGroup).sort()) console.log('  ', String(n).padStart(4), g);
