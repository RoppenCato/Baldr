// Copies the recordings this game asks for out of Baldr's library into sounds/, with who made them: node tools/sounds.mjs
// Which: the `lib` rows of src/sounds.js that the chosen way uses, the place's steps, its bed and its music (src/look/places.js, or the idea's
// sound.step, sound.place and sound.music: a name in library/sounds/index.json, or "none"). Without the library the sounds made in code play.
// A recording of the game's own: its file in sounds/ and a row in sounds/index.json with "own": true; both stay when this runs again.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const TAKES = 4;
export function library(root) { for (const b of [process.env.BALDR, resolve(root, '..', '..'), 'C:/dev/Baldr']) if (b && existsSync(join(b, 'library', 'sounds', 'index.json'))) return b; return null; }
export async function fetchSounds(root) {
  const baldr = library(root), to = join(root, 'sounds'); if (!baldr) return existsSync(join(to, 'index.json')) ? '' : 'Baldr\'s library is not on this computer: the sounds made in code play';
  const [{ HUMS, SOUNDS }, { PLACES }, { fill }] = await Promise.all(['src/sounds.js', 'src/look/places.js', 'src/idea.js'].map((f) => import(pathToFileURL(join(root, f)).href))), log = console.info; console.info = () => {}; const idea = fill(JSON.parse(readFileSync(join(root, 'data', 'game.json'), 'utf8'))); console.info = log;
  const all = JSON.parse(readFileSync(join(baldr, 'library', 'sounds', 'index.json'), 'utf8')).sounds, dir = (s) => dirname(s.files[0]).replace('library/sounds/', ''), find = (n) => all.find((s) => `${dir(s)}/${s.name}` === n) ?? all.find((s) => s.name === n);
  const way = join(root, 'src', 'ways', idea.play), code = readdirSync(way).map((f) => readFileSync(join(way, f), 'utf8')).join('\n') + readFileSync(join(root, 'src', 'main.js'), 'utf8'), P = PLACES[idea.world.kind] ?? PLACES.meadow, want = {};
  for (const [n, s] of Object.entries({ ...SOUNDS, ...HUMS })) if (s.lib && code.includes(`'${n}'`)) want[n] = [s.lib, TAKES]; if (want.step) want.step = [idea.sound.step ?? `world/steps/${P.step}`, 6]; want.place = [idea.sound.place ?? P.bed, 1]; want.music = [idea.sound.music ?? P.song, 1];
  const old = existsSync(join(to, 'index.json')) ? JSON.parse(readFileSync(join(to, 'index.json'), 'utf8')) : {}, own = Object.fromEntries(Object.entries(old).filter(([, s]) => s.own)), mine = new Set(Object.values(own).flatMap((s) => s.files));
  for (const s of Object.values(old)) if (!s.own) for (const f of s.files) if (!mine.has(f)) rmSync(join(to, basename(f)), { force: true }); mkdirSync(to, { recursive: true }); const index = { ...own }, from = new Set(), driving = []; let n = 0; const missing = [];
  for (const [name, [lib, takes]] of Object.entries(want)) { if (!lib || lib === 'none' || own[name]) continue; const s = find(lib); if (!s) { missing.push(lib); continue; } index[name] = { files: [], gain: s.gain ?? 1, ...(s.loud && { loud: [] }) }; for (const f of s.files.slice(0, takes)) { const src = join(baldr, f); if (!existsSync(src)) continue; copyFileSync(src, join(to, basename(f))); index[name].files.push(basename(f)); index[name].loud?.push(s.loud[s.files.indexOf(f)] ?? 0); n++; if (f.includes('/driving/')) driving.push(basename(f)); } for (const l of String(s.from ?? '').split(/[,\s]+/)) if (l) from.add(l); if (!index[name].files.length) delete index[name]; }
  const rows = readFileSync(join(baldr, 'library', 'sounds', 'CREDITS.md'), 'utf8').split('\n').filter((l) => { const m = /^\| \*\*(\w)\*\* \|/.exec(l); return m && from.has(m[1]); }).map((l) => l.split('|').slice(2, 4).map((c) => c.trim())), cars = driving.length ? readFileSync(join(baldr, 'library', 'sounds', 'driving', 'CREDITS.md'), 'utf8').split('\n').filter((l) => driving.some((f) => l.startsWith('- ') && l.includes(f))) : [];
  writeFileSync(join(to, 'index.json'), JSON.stringify(index, null, 1) + '\n'); writeFileSync(join(to, 'CREDITS.md'), `# Where these sounds come from\n\nCopied out of Baldr's library by tools/sounds.mjs, cut and changed there.\n\n${rows.map(([a, b]) => `- ${a}. ${b}`).join('\n')}\n${cars.join('\n')}\n`);
  return `${n} recordings from Baldr's library in sounds/${missing.length ? `; not found: ${missing.join(', ')}` : ''}`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(await fetchSounds(resolve(fileURLToPath(import.meta.url), '..', '..')));
