#!/usr/bin/env node
// sound-cut: looks at a recording by its numbers (nobody here hears), before anything is cut from it (from MrDriver's studio, 2026-12-22).
//   node library/tools/sound-cut.mjs FILE ...                 length, level, the strongest notes under 600 Hz (--top 900)
//     --shape [0.05]        its loudness along its length as one row of digits, 0 silence to 9 full: where a hit starts, how long it rings
//     --rows 1              every second's level and strongest notes
//     --track 0.5           every half second: level, how fast it repeats, how surely (--lo 20 --hi 400: the range looked in)
//     --steady              the stretches where it holds one pitch (an engine at steady revs)
//     --at 33.1 39.1        the strongest notes of that stretch only
//     --comb [0 8]          the rate all its notes are multiples of, for the whole or a stretch (--lo 8 --hi 120)
//     --follow t0 t1 f0     follows a rate that moves, from t0 to t1 seconds, starting at about f0 Hz
// An engine's revs: every note of a four-stroke is a multiple of its cycle (two turns), so revs = 120 x the comb's rate.
import { basename } from 'node:path';
import { comb, decode, follow, level, peaks, pitchAt, RATE, spectrum } from './sound-lib.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? Number(args[args.indexOf(`--${n}`) + 1]) : d);
const files = args.filter((a) => /\.\w{3,4}$/.test(a));
const step = opt('track', 0);
const lo = opt('lo', 20);
const hi = opt('hi', 400);
// (with --comb, --lo and --hi are the range the cycle is looked for in: say them, 8 and 120 fit most engines)
for (const file of files) {
  const x = decode(file), id = basename(file);
  const l = level(x);
  const pk = peaks(spectrum(x), 15, opt('top', 600), 7);
  console.log(`${id}: ${(x.length / RATE).toFixed(2)} s  rms ${l.rms.toFixed(3)} peak ${l.peak.toFixed(2)}  notes ${pk.map((p) => `${p.f.toFixed(1)}(${Math.round((p.m / pk[0].m) * 100)})`).join(' ')}`);
  // --comb [from to]: the rate its notes are multiples of (an engine's cycle), the best few, for the whole file or a stretch.
  if (args.includes('--comb')) {
    const i = args.indexOf('--comb');
    const a = Number(args[i + 1]) >= 0 && Number(args[i + 2]) > 0 ? Math.floor(Number(args[i + 1]) * RATE) : 0;
    const b = a || Number(args[i + 1]) === 0 ? Math.floor(Number(args[i + 2]) * RATE) : x.length;
    const cs = comb(spectrum(x, a, Math.min(b, x.length)), opt('lo', 8), opt('hi', 120));
    console.log('  comb: ' + cs.map((q) => `${q.f.toFixed(2)}Hz(${q.score.toFixed(2)})`).join(' '));
  }
  // --follow t0 t1 f0: the rate from t0 to t1 seconds, starting at about f0 Hz.
  if (args.includes('--follow')) {
    const i = args.indexOf('--follow');
    const tr = follow(x, Number(args[i + 1]), Number(args[i + 2]), Number(args[i + 3]), { step: opt('step', 0.25) });
    console.log('  follow: ' + tr.map((q) => `${q.t.toFixed(2)}:${q.f.toFixed(1)}(${q.strength.toFixed(2)})`).join(' '));
  }
  // --at 33.1 39.1: the strongest notes of that stretch only.
  if (args.includes('--at')) {
    const i = args.indexOf('--at');
    const a = Math.floor(Number(args[i + 1]) * RATE);
    const b = Math.floor(Number(args[i + 2]) * RATE);
    const q = peaks(spectrum(x, a, b), 15, opt('top', 600), 10);
    console.log(`  ${args[i + 1]}-${args[i + 2]}s rms ${level(x, a, b).rms.toFixed(3)} peak ${level(x, a, b).peak.toFixed(2)}: ${q.map((p) => `${p.f.toFixed(1)}(${Math.round((p.m / q[0].m) * 100)})`).join(' ')}`);
  }
  if (args.includes('--steady')) {
    // A stretch is steady when five looks across 1.2 seconds agree on the repeat rate within 2.5% and each is sure.
    const found = [];
    let run = null;
    for (let t = 0.1; t + 1.6 < x.length / RATE; t += 0.3) {
      const ps = [0, 0.25, 0.5, 0.75, 1].map((d) => pitchAt(x, (t + d) * RATE, lo, hi, 0.2));
      const fs = ps.map((p) => p.f);
      const mid = [...fs].sort((a, b) => a - b)[2];
      const ok = ps.every((p) => p.strength > 0.5 && Math.abs(p.f - mid) / mid < 0.025);
      if (ok && run && Math.abs(mid - run.f) / run.f < 0.04) {
        run.t1 = t + 1.2;
        run.n++;
        run.s = Math.max(run.s, Math.min(...ps.map((p) => p.strength)));
      } else {
        if (run) found.push(run);
        run = ok ? { t0: t, t1: t + 1.2, f: mid, n: 1, s: Math.min(...ps.map((p) => p.strength)) } : null;
      }
    }
    if (run) found.push(run);
    console.log('  steady: ' + (found.map((r) => `${r.t0.toFixed(1)}-${r.t1.toFixed(1)}s ${r.f.toFixed(1)}Hz(${r.s.toFixed(2)}) rms ${level(x, Math.floor(r.t0 * RATE), Math.floor(r.t1 * RATE)).rms.toFixed(3)}`).join(' | ') || 'none'));
  }
  // --rows 1: each second's level and its strongest notes (what a rendered clip does along its length).
  if (args.includes('--rows')) {
    const st = opt('rows', 1);
    for (let t = 0; t + st <= x.length / RATE + 1e-6; t += st) {
      const a = Math.floor(t * RATE), b = Math.floor((t + st) * RATE), q = peaks(spectrum(x, a, b, 16384), 20, opt('top', 900), 5);
      console.log(`  ${t.toFixed(1).padStart(5)} s  rms ${level(x, a, b).rms.toFixed(3)}  ${q.map((p) => `${p.f.toFixed(0)}(${Math.round((p.m / q[0].m) * 100)})`).join(' ')}`);
    }
  }
  if (step) {
    const rows = [];
    for (let t = 0; t + 0.6 < x.length / RATE; t += step) {
      const p = pitchAt(x, t * RATE + 0.15 * RATE, lo, hi);
      const r = level(x, Math.floor(t * RATE), Math.floor((t + step) * RATE));
      rows.push(`${t.toFixed(1)}s ${r.rms.toFixed(3)} ${p.f.toFixed(1)}Hz(${p.strength.toFixed(2)})`);
    }
    console.log('  ' + rows.join(' | '));
  }
}

// --shape [step]: the whole file's loudness along its length as one row of digits (0 = silence, 9 = full), a digit
// every `step` seconds (0.05 if not said): where a hit starts and how long it rings, where a horn sounds.
if (args.includes('--shape')) {
  const st = Number(args[args.indexOf('--shape') + 1]) > 0 ? Number(args[args.indexOf('--shape') + 1]) : 0.05;
  for (const file of files) {
    const x = decode(file), id = basename(file);
    let row = '';
    for (let a = 0; a < x.length; a += Math.floor(st * RATE)) {
      const r = level(x, a, Math.min(x.length, a + Math.floor(st * RATE))).rms;
      row += String(Math.max(0, Math.min(9, Math.round((20 * Math.log10(Math.max(1e-6, r)) + 54) / 6))));
    }
    console.log(`${id} (${st} s a digit): ${row}`);
  }
}
