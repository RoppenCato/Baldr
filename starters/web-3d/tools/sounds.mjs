#!/usr/bin/env node
// Takes the sounds named in src/data/sounds.json out of Baldr's library and lays them in public/sounds as small MP3 files, which every phone plays (Vorbis does not on older iPhones).
//   node tools/sounds.mjs [--library C:\dev\Baldr\library] [--again]      ffmpeg is needed: on the PATH, or C:\dev\ffmpeg\bin
// Writes the library's own loudness and each sound's sources into src/data/sounds.json, and public/sounds/CREDITS.md. Only what is missing is made; what no row names is taken away.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..'), arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1]; };
const LIB = [arg('library'), join(HERE, '../../library'), 'C:/dev/Baldr/library'].filter(Boolean).map((p) => resolve(p)).find((p) => existsSync(join(p, 'sounds/index.json')));
if (!LIB) { console.error('Baldr\'s library is not found: --library <its folder>'); process.exit(1); }
const FF = existsSync('C:/dev/ffmpeg/bin/ffmpeg.exe') ? 'C:/dev/ffmpeg/bin/ffmpeg.exe' : 'ffmpeg', file = join(HERE, 'src/data/sounds.json'),
  D = JSON.parse(readFileSync(file, 'utf8')), out = join(HERE, 'public/sounds'); mkdirSync(out, { recursive: true });
const index = JSON.parse(readFileSync(join(LIB, 'sounds/index.json'), 'utf8')).sounds, whose = new Map(); for (const s of index) for (const f of s.files) whose.set(f, s);
const want = new Set(['CREDITS.md']), used = new Map(); let made = 0, bad = 0;

const turn = (from, to, args) => {
  want.add(to); const src = join(LIB, 'sounds', `${from}.ogg`); if (!existsSync(src)) { console.error(`not in the library: ${from}.ogg`); bad++; return; }
  if (existsSync(join(out, to)) && !process.argv.includes('--again')) return;
  execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-vn', ...args, join(out, to)]); made++;
};
const one = (from, k) => [`${from}_${k}`, from].find((f) => existsSync(join(LIB, 'sounds', `${f}.ogg`))) || `${from}_${k}`;
for (const [name, r] of Object.entries(D.sounds))
  for (let k = 1; k <= r.n; k++) {
    const f = one(r.from, k), s = whose.get(`library/sounds/${f}.ogg`); r.gain ??= Math.round((s?.gain ?? 0.5) * 1000) / 1000; used.set(f, s);
    turn(f, `${name}_${k}.mp3`, ['-ac', '1', '-ar', '44100', '-b:a', r.loop ? '56k' : '72k']);
  }
for (const [name, r] of Object.entries(D.music)) {
  const s = whose.get(`library/sounds/${r.from}.ogg`); r.gain ??= Math.round((s?.gain ?? 0.7) * 1000) / 1000; used.set(r.from, s);
  turn(r.from, `music_${name}.mp3`, ['-ac', '2', '-ar', '44100', '-b:a', '88k']);
}
for (const f of readdirSync(out)) if (!want.has(f)) { rmSync(join(out, f)); console.log(`taken away: ${f}`); }
writeFileSync(file, JSON.stringify(D, null, 2).replace(/\{\n\s+("from"[^}]*)\n\s+\}/g, (_, x) => `{ ${x.replace(/\n\s+/g, ' ')} }`) + '\n');

const marks = [...new Set([...used.values()].flatMap((s) => String(s?.from || '').split(/,\s*/)).filter((m) => /^[A-Z]$/.test(m)))].sort(),
  lines = readFileSync(join(LIB, 'sounds/CREDITS.md'), 'utf8').split('\n').filter((l) => marks.some((m) => l.startsWith(`| **${m}** |`)));
writeFileSync(join(out, 'CREDITS.md'), `# Where these sounds come from\n\nWritten by \`tools/sounds.mjs\`. All from Baldr's library (\`library/sounds\`), made smaller as MP3; each row of \`src/data/sounds.json\` says from where. The marks:\n\n| Mark | Who and what | Licence |\n| --- | --- | --- |\n${lines.join('\n')}\n\nFrom the library's \`zite/\` pack (the jelly): the same recordings, layered for our own game Zite.\n\n| Sound | Marks |\n| --- | --- |\n${Object.entries({ ...D.sounds, ...Object.fromEntries(Object.entries(D.music).map(([k, v]) => [`music_${k}`, v])) }).map(([n, r]) => `| ${n} | ${used.get(one(r.from, 1))?.from || used.get(r.from)?.from || 'zite'} |`).join('\n')}\n`);
const size = (f) => statSync(join(out, f)).size, all = readdirSync(out).filter((f) => f.endsWith('.mp3')), sum = (l) => Math.round(l.reduce((s, f) => s + size(f), 0) / 1024);
console.log(`${made} made, ${all.length} there: ${sum(all.filter((f) => !f.startsWith('music_')))} kB of sounds, ${sum(all.filter((f) => f.startsWith('music_')))} kB of music${bad ? `; ${bad} missing` : ''}`);
process.exit(bad ? 1 : 0);
