// Packs files into scripts the page can load off the disk too.
//   node tools/pack.mjs sounds [--from C:/dev/Baldr/library/sounds]    the list below  -> assets/sounds/game.js
//   node tools/pack.mjs list [word]        every sound there is to choose from, set by set (all, or those with the word in them)
//   node tools/pack.mjs music <file.ogg> --name journey [--gain 0.56] [--ffmpeg <path>] [--q 1]   -> assets/music/journey.js (smaller, the same length to the sample)
//   node tools/pack.mjs sheet <folder>    an Art Director's <name>.json and its pictures -> assets/sheets/<name>.js (then a <script> line in index.html)
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
// the game's name for a sound: [the set in the library, its name there, how many takes, louder or softer]
const LIST = {
  jump: ['world/steps', 'jump', 3], land: ['world/steps', 'land', 3], step_grass: ['world/steps', 'step_grass', 6], step_sand: ['world/steps', 'step_sand', 6], step_snow: ['world/steps', 'step_snow', 6],
  swish: ['world/fight', 'swish', 4], swish_heavy: ['world/fight', 'swish_heavy', 3], hit: ['world/fight', 'hit', 5], hit_axe: ['world/fight', 'hit_axe', 4], hurt: ['world/fight', 'hurt', 4], falls_dead: ['world/fight', 'falls_dead', 3],
  cast: ['world/magic', 'fire_shot', 3], spell: ['world/magic', 'spark', 4], bow: ['world/bow', 'bow_loose', 4], wall: ['world/bow', 'stick_wood', 3], shot: ['western/guns', 'derringer_shot', 3], round: ['western/guns', 'derringer_round', 2], empty: ['western/guns', 'derringer_dry', 2],
  take: ['world/work', 'take', 4], heal: ['world/work', 'bush_picked', 2], open: ['world/magic', 'rune_wakes', 2, 3], won: ['world/menus', 'quest_done', 2], tap: ['world/menus', 'tap', 2], hop: ['world/water', 'plop', 3],
  lamp: ['world/fire', 'torch_on', 3], step_roof: ['world/steps', 'step_stone', 6], town: ['world/places', 'town_night', 1], bell: ['world/places', 'bell_great', 1], jackdaw: ['world/birds', 'jackdaw', 3], cat: ['world/beasts', 'cat', 2],
  boar: ['world/beasts', 'boar', 3], wolf: ['world/beasts', 'wolf', 3], raven: ['world/birds', 'raven', 2], warbler: ['world/birds', 'warbler', 3], blackbird: ['world/birds', 'blackbird', 3], robin: ['world/birds', 'robin', 3], grasshopper: ['world/birds', 'grasshopper', 4], wind: ['world/weather', 'wind', 1], leaves: ['world/weather', 'leaves', 1]
};
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d; }, mb = (n) => (n / 1048576).toFixed(2) + ' MB';
const put = (kind, name, table, value) => { const dir = join(root, 'assets', kind); mkdirSync(dir, { recursive: true }); const s = `(window.${table} = window.${table} || {})[${JSON.stringify(name)}] = ${JSON.stringify(value)};\n`; writeFileSync(join(dir, name + '.js'), s); console.log('assets/' + kind + '/' + name + '.js: ' + mb(s.length)); };
if (args[0] === 'list') {
  const from = opt('from', 'C:/dev/Baldr/library/sounds'), word = args[1] && !args[1].startsWith('--') ? args[1].toLowerCase() : ''; let n = 0;
  const walk = (dir, name) => { if (existsSync(join(dir, 'set.json'))) { const all = Object.entries(JSON.parse(readFileSync(join(dir, 'set.json'), 'utf8')).sounds || {}).filter(([k]) => (name + '/' + k).toLowerCase().includes(word)).map(([k, s]) => k + ' (' + (s.files || []).length + ')'); n += all.length; if (all.length) console.log(name + ': ' + all.join(', ')); } for (const d of readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) walk(join(dir, d.name), name ? name + '/' + d.name : d.name); };
  walk(from, ''); console.log(n + ' sounds, how many takes in brackets; to hear them open library/sounds.html in Baldr. Then a row in LIST here, and: node tools/pack.mjs sounds'); process.exit(0);
} else if (args[0] === 'sounds') {
  const from = opt('from', 'C:/dev/Baldr/library/sounds'), files = {}, gain = {}, marks = new Set(); let missing = 0;
  for (const [name, [set, there, takes, k]] of Object.entries(LIST)) {
    const s = JSON.parse(readFileSync(join(from, set, 'set.json'), 'utf8')).sounds[there]; if (!s) { console.log('not in the library: ' + set + '/' + there); missing++; continue; }
    gain[name] = Math.round(s.gain * (k || 1) * 1000) / 1000; s.files.slice(0, takes).forEach((f, i) => { files[name + '_' + (i + 1)] = readFileSync(join(from, set, f)).toString('base64'); }); String(s.from || '').split(/,\s*/).forEach((m) => m && marks.add(m));
  }
  put('sounds', 'game', '__SFX', { gain, files }); console.log(Object.keys(gain).length + ' sounds, ' + Object.keys(files).length + ' files; from the sources ' + [...marks].sort().join(', ') + ' (assets/CREDITS.md)'); process.exit(missing ? 1 : 0);
} else if (args[0] === 'music') {
  const file = args[1], name = opt('name', basename(file || '', extname(file || ''))), ff = opt('ffmpeg', 'ffmpeg'), dir = mkdtempSync(join(tmpdir(), 'song-')), small = join(dir, 'song.ogg');
  const count = (f) => execFileSync(ff, ['-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).length / 2;
  execFileSync(ff, ['-v', 'error', '-y', '-i', file, '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', opt('q', '1'), small]); const a = count(file), b = count(small);
  put('music', name, '__MUSIC', { rate: 44100, frames: a, gain: Number(opt('gain', 1)), data: readFileSync(small).toString('base64') }); console.log(name + ': ' + (a / 44100).toFixed(2) + ' s, ' + a + ' samples round' + (a === b ? '' : ' (the small file holds ' + b + ')')); rmSync(dir, { recursive: true, force: true });
} else if (args[0] === 'sheet') {
  const from = args[1], j = readdirSync(from).find((f) => f.endsWith('.json')), name = basename(j, '.json'), images = {}; mkdirSync(join(root, 'assets', 'sheets', name), { recursive: true });
  for (const f of readdirSync(from)) if (/\.(png|webp|jpg)$/i.test(f)) { copyFileSync(join(from, f), join(root, 'assets', 'sheets', name, f)); images[f] = 'assets/sheets/' + name + '/' + f; }
  put('sheets', name, '__SHEETS', { meta: JSON.parse(readFileSync(join(from, j), 'utf8')), images }); console.log('add to index.html before src/game.js: <script src="assets/sheets/' + name + '.js"></script>; the set named "hero" takes the place of the drawn one');
} else console.log('node tools/pack.mjs list [word] | sounds | music <file> --name N | sheet <folder>');
if (!existsSync(join(root, 'assets', 'CREDITS.md'))) console.log('assets/CREDITS.md is missing: say where each sound is from');
