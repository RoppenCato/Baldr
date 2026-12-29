// Which of a game's own sounds come late, and where to begin them. A sound that answers a press or a foot is loud at once (craft/sound.md, "On time").
//   node library/tools/late.mjs <folder with .mp3 or .ogg>                         lists every short sound that is loud only after 0.06 s
//   node library/tools/late.mjs <folder> --index <index.json> --for "step_*,tap"   writes "skip": [seconds per take] into those rows of a Godot starter's index
// A skipped beginning still leaves 0.08 s (--leave) before the loud part, so that a crunch keeps its rise.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { decodeSoon, loudAt, RATE } from './sound-lib.mjs';
const a = process.argv.slice(2), opt = (n, d) => (a.includes(n) ? a[a.indexOf(n) + 1] : d), folder = a[0];
if (!folder || folder.startsWith('--')) { console.error('a folder of sounds is needed'); process.exit(1); }
const leave = Number(opt('--leave', 0.08)), files = readdirSync(folder).filter((f) => /\.(mp3|ogg)$/.test(f)), at = {}, long = {}; let k = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (k < files.length) { const f = files[k++]; const x = await decodeSoon(resolve(folder, f)); at[f] = loudAt(x); long[f] = x.length / RATE; } }));
const index = opt('--index');
if (!index) {
  const late = files.filter((f) => at[f] > 0.06 && long[f] < 2.5).sort((p, q) => at[q] - at[p]);
  console.log(`${files.length} sounds; loud only after 0.06 s: ${late.length}\n${late.map((f) => `  ${at[f].toFixed(2)}  ${f}`).join('\n')}`);
} else {
  const fits = opt('--for', '').split(',').filter(Boolean).map((w) => new RegExp(`^${w.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`));
  let text = readFileSync(index, 'utf8'), n = 0; const rows = JSON.parse(text).sounds; // the file keeps its one line a row
  for (const [name, r] of Object.entries(rows)) {
    if (!fits.some((x) => x.test(name))) continue;
    const skip = r.f.map((f) => Math.max(0, Math.round((at[f] - leave) * 100) / 100 || 0));
    const line = new RegExp(`^("${name}": \\{.*?)(, "skip": \\[[^\\]]*\\])?(\\},?)$`, 'm');
    text = text.replace(line, (_, p, __, q) => (skip.some((s) => s > 0) ? (n++, `${p}, "skip": [${skip.join(', ')}]${q}`) : p + q));
  }
  JSON.parse(text); writeFileSync(index, text); console.log(`${n} rows begin later now`);
}
