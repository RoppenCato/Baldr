#!/usr/bin/env node
// collect-library: fills library/ with the sounds and rigs of the older 2D games (Survival, Zite, Drok) that are on this machine
// (Robin, 2026-12-22: "there should be easy accessible rigs, sounds, animations etc there"). The newer games' best sounds and
// music come by collect-sounds.mjs, beside this file.
//
//   node library/tools/collect-library.mjs
//
// It only copies. An original is never moved, renamed or changed; a file already in the library is copied again only
// when the original is newer or another size; nothing in the library is ever deleted. A game's folder that is not on
// this machine is skipped and named at the end, so the same command on another machine adds what that machine has.
// Afterwards run build-sound-board.mjs beside this file to rewrite sounds.html and sounds\index.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEV = 'C:/dev';
const SG_GAME = DEV + '/SG/Game Developer';
const SG_STUDIO = DEV + '/SG/Sound Director';

// The three Blender files that hold Mixamo's skeleton and clips. They and the raw clips go to rigs/survival/mixamo/,
// which .gitignore keeps out of GitHub for its size alone: Mixamo's movements may be used, also in a public repo (Robin, 2026-12-29).
const MIXAMO_BLENDS = new Set(['hero2_mixamo.blend', 'people.blend', 'hero2_grip_test.blend']);

// [from, to under library\, an optional test on the path inside "from"]
const COPIES = [
  ...['free', 'bow', 'ships', 'weather', 'fishing', 'runes', 'robin'].map(s => [`${SG_GAME}/assets/sfx/${s}`, `sounds/survival/${s}`]),
  ...['combat', 'chapter1', 'flesh', 'ui'].map(s => [`${SG_STUDIO}/out/sfx/${s}`, `sounds/survival/${s}`]),   // the studio's full sets: on the PC
  [`${SG_GAME}/assets/sfx`, 'sounds/survival', rel => rel === 'keep.txt'],                                   // the names of Robin's picks
  [`${DEV}/Zite/Sound Director/out/sfx`, 'sounds/zite'],
  [`${SG_GAME}/art/source`, 'rigs/survival', rel => !rel.includes('/') && !MIXAMO_BLENDS.has(rel)],
  [`${SG_GAME}/art/source`, 'rigs/survival/mixamo', rel => MIXAMO_BLENDS.has(rel)],
  [`${SG_GAME}/art/source/mixamo`, 'rigs/survival/mixamo'],
  [`${SG_GAME}/art/build`, 'rigs/builders/survival', rel => rel.endsWith('.py')],
  [`${DEV}/Drok/Art Director/blender`, 'rigs/builders/drok', rel => /\.(py|md)$/.test(rel)],
];

// The Survival game's bundle holds every sound it plays, byte for byte (tools/sfxjs.js writes it). Where the studio's
// own folder is not on this machine, its picks are unpacked from the bundle into these sets.
const BUNDLE = `${SG_GAME}/assets/sfx/combat.js`;
const BUNDLE_SET = {
  flesh: ['hit_w', 'heavyhit_x', 'pain_boar_w', 'pain_wolf_w', 'pain_deer_w', 'pain_snake_w'],
  chapter1: ['hit_club_v', 'heavyhit_club_v', 'logthud_v', 'boxbreak_v', 'wave_v'],
  ui: ['talk_open_f', 'talk_next_e', 'book_open_b', 'book_close_c', 'book_page_b'],
  combat: ['swish_seax', 'swish_spear', 'swish_axe', 'swish_club', 'swish_greataxe', 'parry', 'crit', 'broken', 'stagger', 'dash',
    'hurt', 'die', 'slam', 'finish', 'heavytell', 'perfect', 'tele', 'chain_2', 'chain_3', 'chain_4'],
};
const USE = {   // what each is for, from the Sound Director's library\INDEX.md
  hit_w: 'a light hit on flesh, the slap (Robin\'s pick)', heavyhit_x: 'a heavy hit on flesh (Robin\'s pick)',
  pain_boar_w: 'a boar struck (pick)', pain_wolf_w: 'a wolf struck (pick)', pain_deer_w: 'a deer struck (pick)', pain_snake_w: 'a snake struck (pick)',
  hit_club_v: 'a club hit, a comic bonk (pick)', heavyhit_club_v: 'a heavy club hit (pick)', logthud_v: 'a log\'s thud (pick)',
  boxbreak_v: 'a box breaking: "a nice snappy comforting sound" (pick)', wave_v: 'a wave (pick)',
  talk_open_f: 'a talk window opening (pick; Kenney\'s RPG Audio, CC0)', talk_next_e: 'the next line, a button\'s tap (pick; Kenney\'s RPG Audio, CC0)',
  book_open_b: 'a book or a window opening (pick; Kenney\'s RPG Audio, CC0)', book_close_c: 'a book or a window closing (pick; Kenney\'s RPG Audio, CC0)',
  book_page_b: 'a page turned (pick; Kenney\'s RPG Audio, CC0)',
  swish_seax: 'a short blade\'s swish', swish_spear: 'a spear\'s swish', swish_axe: 'an axe\'s swish', swish_club: 'a club\'s swish',
  swish_greataxe: 'a great axe\'s swish', parry: 'a parry (Robin: "parry and block are good")', crit: 'a critical hit', broken: 'a guard broken',
  stagger: 'a stagger', dash: 'a dash, a dodge', hurt: 'the hero hurt, a grunt', die: 'a man or a beast falls', slam: 'a slam',
  finish: 'a finishing blow', heavytell: 'a heavy blow\'s warning, winding up', perfect: 'a perfect parry', tele: 'an enemy\'s blow telegraphed',
  chain_2: 'combo step 2', chain_3: 'combo step 3', chain_4: 'combo step 4',
};

let copied = 0, kept = 0; const skipped = [];
function copyTree(from, to, test) {
  if (!fs.existsSync(from)) { skipped.push(from); return; }
  const walk = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'node_modules' || e.name === '__pycache__') continue;
      const src = path.join(dir, e.name), r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { walk(src, r); continue; }
      if (test && !test(r)) continue;
      if (/\.js$/i.test(e.name) && fs.statSync(src).size > 1e6) continue;   // a game's bundle, not a sound
      copyFile(src, path.join(LIB, to, r));
    }
  };
  walk(from, '');
}
function copyFile(src, dst) {
  const s = fs.statSync(src);
  // the copy's time is set from the original's and loses a fraction of a millisecond on the way: allow for it
  if (fs.existsSync(dst)) { const d = fs.statSync(dst); if (d.size === s.size && d.mtimeMs >= s.mtimeMs - 2) { kept++; return; } }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst); fs.utimesSync(dst, s.atime, s.mtime); copied++;
}

for (const [from, to, test] of COPIES) copyTree(from, to, test);

// The studio's sets, unpacked from the game's bundle where the copy above found no folder.
let unpacked = 0; const strangers = [];
if (fs.existsSync(BUNDLE)) {
  const text = fs.readFileSync(BUNDLE, 'utf8');
  const b = JSON.parse(text.slice(text.indexOf('] = ') + 4).replace(/;\s*$/, ''));
  const setOf = {}; for (const [set, names] of Object.entries(BUNDLE_SET)) for (const n of names) setOf[n] = set;
  const have = new Set();   // names the library already holds in any Survival set
  const root = path.join(LIB, 'sounds', 'survival');
  if (fs.existsSync(root)) for (const set of fs.readdirSync(root, { withFileTypes: true })) if (set.isDirectory()) {
    for (const f of fs.readdirSync(path.join(root, set.name))) { const m = f.match(/^(.*)_\d+\.(wav|ogg|mp3)$/i); if (m) have.add(m[1]); }
  }
  const made = {};
  for (const key of Object.keys(b.files)) {
    const name = key.replace(/_\d+$/, '');
    if (have.has(name)) continue;
    const set = setOf[name]; if (!set) { if (!strangers.includes(name)) strangers.push(name); continue; }
    const buf = Buffer.from(b.files[key], 'base64');
    const head = buf.toString('latin1', 0, 4);
    const ext = head === 'RIFF' ? 'wav' : head === 'OggS' ? 'ogg' : 'mp3';
    const dir = path.join(root, set); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, key + '.' + ext), buf); unpacked++;
    (made[set] = made[set] || {}); (made[set][name] = made[set][name] || []).push(key + '.' + ext);
  }
  for (const [set, names] of Object.entries(made)) {
    const dir = path.join(root, set);
    for (const [name, files] of Object.entries(names)) {
      fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify({ name, category: set, gain: b.gain[name] ?? null, use: USE[name] || '',
        variations: files.map(file => ({ file })), from: 'unpacked from the Survival game\'s bundle assets/sfx/combat.js' }, null, 2) + '\n');
    }
    fs.writeFileSync(path.join(dir, 'NOTES.md'), `# ${set}: the Survival game's picks, unpacked from its bundle\n\n` +
      `These files are the sounds of the studio's \`${set}\` set that the Survival game plays, unpacked byte for byte from the game's\n` +
      `bundle \`assets/sfx/combat.js\` by \`library/tools/collect-library.mjs\` on ${new Date().toISOString().slice(0, 10)}. The gains are the game's own\n` +
      `(levelled against the combat hit). The studio's full set, with the candidates Robin did not pick and the studio's notes,\n` +
      `is \`C:\\dev\\SG\\Sound Director\\out\\sfx\\${set}\\\` on the PC: run the collector there and it copies the whole set over these.\n` +
      `Recorded material is CC0 or free for any use; the credits are in \`../free/CREDITS.md\`.\n\n` +
      Object.keys(names).sort().map(n => `- \`${n}\` (${names[n].length}): ${USE[n] || ''}`).join('\n') + '\n');
  }
}

console.log(`library: ${LIB}`);
console.log(`copied ${copied} file(s), ${kept} already there, ${unpacked} unpacked from the Survival game's bundle`);
if (strangers.length) console.log('in the bundle, in no set here (left alone): ' + strangers.join(', '));
if (skipped.length) console.log('not on this machine (skipped):\n  ' + skipped.join('\n  '));
