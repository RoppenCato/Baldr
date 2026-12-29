#!/usr/bin/env node
// find: the library's sounds by a word, for one who cannot hear them.
//   node library/tools/find.mjs bell                 every sound with the word in its name, its use, its set or its kind
//   node library/tools/find.mjs roar monster         with both words
//   node library/tools/find.mjs hit --quick          only those with a take that is loud within 0.03 s (for what answers a press); its takes are named
//   node library/tools/find.mjs wind --loop          only those that go round
//   --all: past the first 40       --json: all of them as data, for a script
// A line: where it lies, how many takes, how long, `loud` (seconds until it is really heard, the quickest and the slowest take), what it is.
// Reads library/sounds/index.json, which build-sound-board.mjs writes. To hear them: library/sounds.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), QUICK = 0.03;
const all = JSON.parse(fs.readFileSync(path.join(HERE, '../sounds/index.json'), 'utf8')).sounds;
const args = process.argv.slice(2), has = (f) => args.includes('--' + f), words = args.filter((a) => !a.startsWith('--')).map((w) => w.toLowerCase());
if (!words.length && !has('quick') && !has('loop')) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 9).map((l) => l.slice(3)).join('\n')); process.exit(1); }

const quick = (s) => s.files.filter((f, i) => s.loud[i] !== null && s.loud[i] <= QUICK);
const text = (s) => `${s.name} ${s.use} ${s.set} ${s.group} ${s.game}`.toLowerCase();
// a word in the name first, then the words of its use, then the rest; within these the library's own order, the newest and best packs first
const near = (s) => words.reduce((n, w) => n + (s.name.toLowerCase().split(/[_-]/).includes(w) ? 0 : s.name.toLowerCase().includes(w) ? 1 : (s.use || '').toLowerCase().includes(w) ? 2 : 3), 0);
const found = all.filter((s) => !/^(a tour of this set|the whole set in one file)/.test(s.use || '') && words.every((w) => text(s).includes(w)) && (!has('loop') || s.loop) && (!has('quick') || quick(s).length)).sort((a, b) => near(a) - near(b));
if (has('json')) { console.log(JSON.stringify(found, null, 1)); process.exit(0); }

const span = (v, n) => { const a = v.filter((x) => x !== null).sort((x, y) => x - y); return !a.length ? '?' : a[0].toFixed(n) === a[a.length - 1].toFixed(n) ? a[0].toFixed(n) : `${a[0].toFixed(n)}-${a[a.length - 1].toFixed(n)}`; };
for (const s of has('all') ? found : found.slice(0, 40)) {
  const dir = s.files[0].split('/').slice(2, -1).join('/'), takes = quick(s), some = has('quick') && takes.length < s.files.length ? `   quick: ${takes.map((f) => path.basename(f)).join(' ')}` : '';
  console.log(`${`${dir}/${s.name}`.padEnd(46)} ${String(s.files.length).padStart(2)} x ${(s.seconds ? span(s.seconds, 1) + ' s' : '').padEnd(11)} loud ${span(s.loud, 2).padEnd(10)} ${s.loop ? 'loop  ' : ''}${(s.use || '').length > 90 ? s.use.slice(0, 88) + '..' : s.use || ''}${some}`);
}
console.log(found.length ? `${found.length} sounds${found.length > 40 && !has('all') ? ', the first 40 shown (--all)' : ''}. The files: library/sounds/<place>; levels and all else: --json, or library/sounds/index.json` : 'Nothing with ' + words.join(' and ') + '. Try a shorter word, or one that says what is heard: knock, crack, growl, chime.');
