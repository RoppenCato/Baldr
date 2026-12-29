#!/usr/bin/env node
// collect-driving: the engines and driving sounds of MrDriver, cut anew from its downloads into library/sounds/driving/.
//
//   node library/tools/collect-driving.mjs           (then: node library/tools/build-sound-board.mjs)
//
// It only reads the game's folder (its recipes: which stretch of which free recording; its list of authors). A loop is written as an OGG
// exactly one round long, so it goes round by itself in a browser and in Godot. Each layer is checked: the note that proves its revs must
// still be there after cutting. Without the game on this computer the set stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decode, encode, flatten, follow, highpass, level, levelTo, peaks, pickLoop, pitchAt, RATE, seam, spectrum, steady, wobble } from './sound-lib.mjs';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = process.env.MRDRIVER || path.resolve(LIB, '../../MrDriver/Game Developer'), RAW = path.join(GAME, 'work/sounds/raw');
if (!fs.existsSync(RAW)) { console.log('not on this computer, nothing done: ' + RAW); process.exit(0); }
const { ENGINES, FX } = await import(pathToFileURL(path.join(GAME, 'tools/dev/sound-recipes.mjs')));
const sources = JSON.parse(fs.readFileSync(path.join(GAME, 'tools/dev/sound-sources.json'), 'utf8'));
const cache = new Map(), raw = (id) => { if (!cache.has(id)) cache.set(id, decode(path.join(RAW, `${id}.mp3`))); return cache.get(id); };
const used = new Map(), use = (id, what) => used.set(id, [...(used.get(id) || []), what]);
// a loop under a second and a half goes round twice in its file: ffmpeg (and Chrome with it) cannot trim an OGG of one page, and 2 ms too many are a tick
const twice = (x) => { if (x.length > 1.5 * RATE) return x; const y = new Float32Array(x.length * 2); y.set(x); y.set(x, x.length); return y; };
const plain = { diesel2: 'diesel_small', turbo4: 'turbo_four', oldcarb: 'old_four', rally: 'rally_four', small: 'small_four', bike: 'motorbike', outboard2: 'outboard_fast' };
const OUT = path.join(LIB, 'sounds/driving'); let bytes = 0, odd = 0;
const finish = (set, o) => fs.writeFileSync(path.join(OUT, set, 'set.json'), JSON.stringify({ set, ...o, game: 'MrDriver', credits: '../CREDITS.md' }, null, 1) + '\n');

const engines = {};
for (const [old, set] of Object.entries(ENGINES)) {
  const name = plain[old] || old, files = [], layers = [], long = [];
  set.layers.forEach((y, i) => {
    let x = raw(y.src), t0 = y.from ?? 0.12, t1 = y.to ?? x.length / RATE;
    if (y.hold) { const tr = follow(x, ...y.hold, { step: 0.05 }), mid = tr.map((p) => p.f).sort((a, b) => a - b)[tr.length >> 1]; x = steady(x, tr, mid, y.hold[0], y.hold[1]); t0 = 0.08; t1 = x.length / RATE; }
    x = highpass(x, y.hp ?? set.hp ?? 28);
    if (y.flat) { x = flatten(x.slice(Math.floor(t0 * RATE), Math.floor(t1 * RATE))); t1 -= t0; t0 = 0.05; }
    const cut = pickLoop(x, Math.min(y.len ?? set.len ?? 2.4, t1 - t0 - 0.3), t0, t1), loop = levelTo(twice(cut.loop), 0.16, 0.9), file = `${name}_${i + 1}.ogg`;
    bytes += encode(path.join(OUT, 'engines', file), loop);
    const back = decode(path.join(OUT, 'engines', file)), hear = [0.25, 0.6].map((k) => pitchAt(back, back.length * k, y.f * 0.9, y.f * 1.1, Math.min(0.45 * back.length / RATE, Math.max(0.2, 4 / y.f)))), by = hear.every((p) => p.strength > 0.25 && Math.abs(p.f - y.f) / y.f < 0.06) ? 'heard' : peaks(spectrum(back), 4, Math.max(200, y.f * 1.5), 20).some((p) => Math.abs(p.f - y.f) / y.f < 0.03) ? 'only its note is there' : 'NOT FOUND', ok = by[0] !== 'N' && back.length === loop.length && seam(back) < 12;
    if (!ok) odd++;
    console.log(`${ok ? '  ' : '!!'} ${file.padEnd(22)} ${String(y.rpm).padStart(5)} revs  ${(loop.length / RATE).toFixed(2)} s  join ${cut.match.toFixed(2)}  level spread ${wobble(loop).toFixed(2)}  repeats at ${hear.map((p) => p.f.toFixed(1)).join('/')} Hz (should be ${y.f}, sure ${Math.min(...hear.map((p) => p.strength)).toFixed(2)}: ${by})  step at the seam ${seam(back).toFixed(1)}`);
    files.push(file); long.push(loop.length / RATE); layers.push({ file, rpm: y.rpm, ...(y.load ? { load: y.load } : {}), ...(y.gain ? { gain: y.gain } : {}) }); use(y.src, file);
  });
  engines[name] = { label: set.what, files, gain: 1, seconds: [Math.min(...long), Math.max(...long)].map((s) => +s.toFixed(2)), loop: true, idle: set.idle, redline: set.redline, layers };
}
finish('engines', { title: 'Recorded engines', how: 'one engine is one to six loops at steady revs: play them all, speed each to the engine\'s revs, let the two nearest be heard (engine.js beside this set does it)', sounds: engines });

const LABEL = { start: ['starter', 'an engine started'], shift: ['gear', 'a gear going in'], backfire: ['backfire', 'an exhaust that pops'], squeal: ['tyres_squeal', 'tyres in a slide'], skid: ['tyres_howl', 'tyres when the car is far round'], gravel: ['gravel', 'driving on gravel'], road: ['road', 'tyres on the road'], wind: ['wind', 'the wind round a car'], scrape: ['scrape', 'steel along a rail'], landing: ['landing', 'a car landing after a jump'], crashS: ['crash_small', 'a knock'], crashM: ['crash_middle', 'a hit'], crashL: ['crash_large', 'a wreck'], glass: ['glass', 'a car window breaking'], hornSmall: ['horn_small', "a small car's horn"], hornBig: ['horn_big', "a bigger car's horn"], hornVan: ['horn_van', "a van's horn"], hornToot: ['horn_toot', 'a short toot'], passby: ['passby', 'a car going by'] };
const road = {};
for (const [old, f] of Object.entries(FX)) {
  const m = /^(crash[SML]|shift)(\d)$/.exec(old), [name, label] = LABEL[m ? m[1] : old], file = m ? `${name}_${m[2]}.ogg` : `${name}.ogg`; let x = raw(f.src), from = f.from ?? 0.2, to = f.to ?? x.length / RATE, out;
  if (f.hp) x = highpass(x, f.hp);
  if (f.flat) { x = flatten(x.slice(Math.floor(from * RATE), Math.floor(to * RATE))); from = 0.05; to = x.length / RATE; }
  if (f.loop) out = levelTo(pickLoop(x, f.len, from, to).loop, 0.12, 0.9);
  else {
    const a = Math.floor((f.from ?? 0) * RATE); out = x.slice(a, Math.min(x.length, a + Math.floor(f.len * RATE)));
    const fi = Math.floor((f.in ?? 0.004) * RATE), fo = Math.floor((f.out ?? 0.06) * RATE), n = out.length;
    for (let i = 0; i < fi; i++) out[i] *= i / fi; for (let i = 0; i < fo; i++) out[n - 1 - i] *= i / fo;
    const k = f.peak / level(out).peak; for (let i = 0; i < n; i++) out[i] *= k;
  }
  bytes += encode(path.join(OUT, 'road', file), out); const s = +(out.length / RATE).toFixed(2), e = (road[name] ??= { label, files: [], gain: 1, seconds: [s, s], ...(f.loop ? { loop: true } : {}) });
  if (f.loop) { const back = decode(path.join(OUT, 'road', file)), ok = back.length === out.length && seam(back) < 12; if (!ok) odd++; console.log(`${ok ? '  ' : '!!'} ${file.padEnd(22)} ${s} s  step at the seam ${seam(back).toFixed(1)}`); }
  e.files.push(file); e.seconds = [Math.min(e.seconds[0], s), Math.max(e.seconds[1], s)]; use(f.src, file);
}
finish('road', { title: 'Driving: the road, crashes, horns', how: 'loops for the road, the wind and the tyres (louder with the speed); crashes by how hard, a little faster or slower each time', sounds: road });

const lic = (s) => ((s.licences[0] || '').includes('zero') ? 'CC0' : (s.licences[0] || '').replace(/^.*licenses\/by\/([\d.]+).*$/, 'CC BY $1')), dec = (t) => (t || '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const rows = [...used].map(([id, what]) => ({ s: sources.find((q) => String(q.id) === String(id)), what })).sort((a, b) => a.s.author.localeCompare(b.s.author) || a.s.id - b.s.id);
for (const r of rows) if (!/^CC0$|^CC BY [\d.]+$/.test(lic(r.s))) throw new Error(`not to be passed on: ${r.s.id} ${r.s.licences}`);
const line = (r) => `- "${dec(r.s.title)}" by ${dec(r.s.author)}, https://freesound.org/s/${r.s.id}/${lic(r.s) === 'CC0' ? '' : `, ${lic(r.s)} (https://creativecommons.org/licenses/by/${lic(r.s).slice(6)}/)`}. Here: ${r.what.join(', ')}.`;
fs.writeFileSync(path.join(OUT, 'CREDITS.md'), `# Where the driving sounds come from

Written by \`library/tools/collect-driving.mjs\`. Every one was cut from a recording its author shared on Freesound (freesound.org), and
changed: cut shorter, made to loop, levelled, some held to one pitch.

## These must be named in a game that uses them (Creative Commons Attribution)

Copy the line, with "changed", to where the game shows its credits.

${rows.filter((r) => lic(r.s) !== 'CC0').map(line).join('\n')}

## Given to everyone by their authors (CC0)

${rows.filter((r) => lic(r.s) === 'CC0').map(line).join('\n')}
`);
console.log(`${Object.keys(engines).length} engines, ${Object.keys(road).length} driving sounds, ${(bytes / 1e6).toFixed(1)} MB, ${rows.length} authors' recordings, ${odd} to look at`);
