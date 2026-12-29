// Measuring and cutting recorded sounds when nobody can hear them (from MrDriver's studio, 2026-12-22): a recording is known by its
// numbers: how loud, which notes are strongest, how fast it repeats, how its pitch moves. ffmpeg decodes and encodes; the rest is plain
// arithmetic. sound-cut.mjs looks at a recording with it, collect-driving.mjs cuts engines with it.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const FFMPEG = [process.env.FFMPEG, resolve(HERE, '../../../ffmpeg/bin/ffmpeg.exe')].find((f) => f && existsSync(f)) || 'ffmpeg';
export const RATE = 44100;

/** A sound file as one channel of samples at RATE. */
export function decode(file) {
  const r = spawnSync(FFMPEG, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg could not read ${file}: ${r.stderr}`);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength >> 2).slice();
}

/** The same without waiting, for reading many files side by side. */
export function decodeSoon(file) {
  return new Promise((done, fail) => {
    const p = spawn(FFMPEG, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']), parts = []; let said = '';
    p.stdout.on('data', (d) => parts.push(d)); p.stderr.on('data', (d) => { said += d; }); p.on('error', fail);
    p.on('close', (code) => { if (code) return fail(new Error(`ffmpeg could not read ${file}: ${said}`)); const b = Buffer.concat(parts); done(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.byteLength & ~3)))); });
  });
}

/** How late a sound is: seconds from its start until a window of 5 ms first has `share` of the strength of its loudest one. */
export function loudAt(x, share = 0.7, ms = 5) {
  const w = Math.round((RATE * ms) / 1000), v = []; let top = 0;
  for (let i = 0; i < x.length; i += w) { let s = 0; const end = Math.min(i + w, x.length); for (let j = i; j < end; j++) s += x[j] * x[j]; const r = Math.sqrt(s / w); v.push(r); if (r > top) top = r; }
  return top ? Math.round(v.findIndex((r) => r >= share * top) * ms) / 1000 : 0;
}

/** Writes samples as an OGG, one channel, exactly as long as they are (a loop stays a loop). Returns the file's bytes. */
export function encode(file, x, q = 5) {
  mkdirSync(dirname(file), { recursive: true });
  const r = spawnSync(FFMPEG, ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', String(q), file], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg could not write ${file}: ${r.stderr}`);
  return statSync(file).size;
}

export function level(x, a = 0, b = x.length) {
  let peak = 0;
  let sum = 0;
  for (let i = a; i < b; i++) {
    const v = x[i];
    sum += v * v;
    if (v > peak) peak = v;
    else if (-v > peak) peak = -v;
  }
  return { rms: Math.sqrt(sum / Math.max(1, b - a)), peak };
}

/** The samples scaled so their RMS is `rms`, but never past `peak`. */
export function levelTo(x, rms = 0.1, peak = 0.89) {
  const l = level(x);
  const k = Math.min(rms / Math.max(1e-9, l.rms), peak / Math.max(1e-9, l.peak));
  const out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = x[i] * k;
  return out;
}

/** An in-place FFT of 2^n complex samples. */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

/**
 * The strength of each note in x[a..b): an averaged spectrum (windows of `n` samples, half overlapping).
 * Returns { mag, hz } where mag[k] is the strength at k * hz.
 */
export function spectrum(x, a = 0, b = x.length, n = 32768) {
  while (n > b - a && n > 1024) n >>= 1;
  const mag = new Float64Array(n / 2);
  let count = 0;
  for (let s = a; s + n <= b; s += n / 2) {
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = x[s + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
    fft(re, im);
    for (let k = 0; k < n / 2; k++) mag[k] += re[k] * re[k] + im[k] * im[k];
    count++;
  }
  for (let k = 0; k < n / 2; k++) mag[k] = Math.sqrt(mag[k] / Math.max(1, count));
  return { mag, hz: RATE / n };
}

/** The strongest separate peaks of a spectrum between `lo` and `hi` Hz: [{ f, m }], strongest first. */
export function peaks({ mag, hz }, lo = 15, hi = 600, count = 8) {
  const out = [];
  const k0 = Math.max(2, Math.floor(lo / hz));
  const k1 = Math.min(mag.length - 2, Math.ceil(hi / hz));
  for (let k = k0; k <= k1; k++) {
    if (mag[k] <= mag[k - 1] || mag[k] < mag[k + 1]) continue;
    // (the peak's true place between the bins, by a parabola through three)
    const d = (0.5 * (mag[k - 1] - mag[k + 1])) / (mag[k - 1] - 2 * mag[k] + mag[k + 1] || 1);
    out.push({ f: (k + d) * hz, m: mag[k] });
  }
  out.sort((p, q) => q.m - p.m);
  const kept = [];
  for (const p of out) {
    if (kept.every((q) => Math.abs(q.f - p.f) > Math.max(2.5, p.f * 0.04))) kept.push(p);
    if (kept.length >= count) break;
  }
  return kept;
}

/**
 * The repeat rate of x round sample `at` (Hz) between `lo` and `hi`: the lag at which the sound best matches
 * itself (a normalised autocorrelation over `win` seconds). Returns { f, strength 0..1 }.
 */
export function pitchAt(x, at, lo = 20, hi = 400, win = 0.25) {
  const w = Math.floor(win * RATE);
  const a = Math.max(0, Math.min(x.length - 2 * w - 2, Math.floor(at - w / 2)));
  const lagLo = Math.floor(RATE / hi);
  const lagHi = Math.min(w, Math.ceil(RATE / lo));
  let best = { f: 0, strength: 0 };
  let e0 = 0;
  for (let i = 0; i < w; i++) e0 += x[a + i] * x[a + i];
  const corr = new Float64Array(lagHi + 2);
  for (let lag = lagLo - 1; lag <= lagHi + 1; lag++) {
    let c = 0;
    let e1 = 0;
    for (let i = 0; i < w; i += 2) {
      c += x[a + i] * x[a + i + lag];
      e1 += x[a + i + lag] * x[a + i + lag];
    }
    corr[lag] = c / Math.sqrt(Math.max(1e-12, (e0 / 2) * e1));
  }
  for (let lag = lagLo; lag <= lagHi; lag++) {
    if (corr[lag] > corr[lag - 1] && corr[lag] >= corr[lag + 1] && corr[lag] > best.strength + 0.02) {
      const d = (0.5 * (corr[lag - 1] - corr[lag + 1])) / (corr[lag - 1] - 2 * corr[lag] + corr[lag + 1] || 1);
      best = { f: RATE / (lag + d), strength: corr[lag] };
    }
  }
  return best;
}

/**
 * A seamless loop out of x: about `len` seconds from `start` seconds on. The end is chosen where the sound best
 * matches the start (within `slack` seconds of the asked length), and the loop's last `fade` seconds are blended
 * into what came just before its start, so the join cannot be heard as a click. Returns the loop's samples.
 */
export function loopOf(x, start, len, { slack = 0.12, fade = 0.06 } = {}) {
  const F = Math.floor(fade * RATE);
  const s = Math.max(F, Math.floor(start * RATE));
  const L0 = Math.floor(len * RATE);
  const S = Math.floor(slack * RATE);
  const W = Math.floor(0.08 * RATE);
  let bestL = L0;
  let best = -Infinity;
  for (let L = L0 - S; L <= L0 + S; L += 3) {
    if (s + L + W >= x.length) break;
    let c = 0;
    let e = 0;
    for (let i = -F; i < W; i += 2) {
      c += x[s + i] * x[s + L + i];
      e += x[s + L + i] * x[s + L + i] + x[s + i] * x[s + i];
    }
    const score = (2 * c) / Math.max(1e-12, e);
    if (score > best) {
      best = score;
      bestL = L;
    }
  }
  const L = Math.min(bestL, x.length - s - 1);
  const out = new Float32Array(L);
  for (let i = 0; i < L; i++) {
    if (i < L - F) out[i] = x[s + i];
    else {
      const t = (i - (L - F)) / F;
      out[i] = x[s + i] * Math.cos((t * Math.PI) / 2) + x[s + i - L] * Math.sin((t * Math.PI) / 2);
    }
  }
  return { loop: out, match: best, seconds: L / RATE };
}

/** How far a loop's wrap is from smooth: the jump across its join against its usual step (1 = like any other step). */
export function seam(loop) {
  let step = 0;
  for (let i = 1; i < loop.length; i++) step += Math.abs(loop[i] - loop[i - 1]);
  step /= loop.length - 1;
  return Math.abs(loop[0] - loop[loop.length - 1]) / Math.max(1e-9, step);
}

/**
 * A stretch of a recording whose pitch moves (an engine run up), played back so that its pitch stands still at
 * `f` Hz: `track` is [{ t seconds, f Hz }] in order; the part from t0 to t1 seconds is read faster where its pitch
 * is under `f` and slower where it is over. Returns the samples.
 */
export function steady(x, track, f, t0, t1) {
  const fAt = (t) => {
    let i = 1;
    while (i < track.length - 1 && track[i].t < t) i++;
    const a = track[i - 1];
    const b = track[i];
    const k = Math.max(0, Math.min(1, (t - a.t) / Math.max(1e-9, b.t - a.t)));
    return a.f + (b.f - a.f) * k;
  };
  const out = [];
  let p = t0 * RATE;
  const end = Math.min(x.length - 2, t1 * RATE);
  while (p < end) {
    const i = Math.floor(p);
    const k = p - i;
    out.push(x[i] * (1 - k) + x[i + 1] * k);
    p += f / Math.max(1, fAt(p / RATE));
  }
  return Float32Array.from(out);
}

/**
 * The rate a sound repeats at, read from its notes: the base note (Hz, between `lo` and `hi`) whose multiples
 * hold the most of the spectrum while the places half-way between them stay empty. An engine's notes are all
 * multiples of its cycle (two turns), so this finds the cycle, or a multiple of it when only some notes are strong.
 * Returns the best few: [{ f, score 0..1 }], best first; a rate and its half score alike, so the higher one is kept.
 */
export function comb(sp, lo = 8, hi = 120, top = 650) {
  const { mag, hz } = sp;
  const at = (f) => {
    const k = f / hz;
    const i = Math.floor(k);
    if (i < 1 || i + 1 >= mag.length) return 0;
    // (the strongest of the three bins round the place: a peak is never exactly on a bin)
    return Math.max(mag[i - 1], mag[i], mag[i + 1], mag[i + 2] || 0);
  };
  let total = 0;
  for (let k = Math.floor(20 / hz); k * hz < top; k++) total += mag[k];
  const mean = total / Math.max(1, Math.floor(top / hz) - Math.floor(20 / hz));
  const out = [];
  for (let f = lo; f <= hi; f *= 1.002) {
    let on = 0;
    let off = 0;
    let n = 0;
    for (let k = 1; k * f < top; k++) {
      on += at(k * f);
      off += at((k + 0.5) * f);
      n++;
    }
    out.push({ f, score: (on - off) / Math.max(1e-12, n * mean) / 10 });
  }
  // The local bests, the highest rate first among near-equals.
  const best = [];
  for (let i = 1; i < out.length - 1; i++) if (out[i].score > out[i - 1].score && out[i].score >= out[i + 1].score) best.push(out[i]);
  best.sort((a, b) => b.score - a.score);
  return best.slice(0, 6);
}

/**
 * Follows a rate that moves (an engine run up): from `t0` seconds, where it repeats at about `f0` Hz, to `t1`,
 * a look every `step` seconds, each within `tol` of the one before. Returns [{ t, f, strength }].
 */
export function follow(x, t0, t1, f0, { step = 0.1, tol = 0.07, win = 0.16 } = {}) {
  const out = [];
  let f = f0;
  for (let t = t0; t <= t1; t += step) {
    const p = pitchAt(x, t * RATE, f * (1 - tol), f * (1 + tol), Math.max(win, 3.2 / f));
    if (p.f > 0 && p.strength > 0.25) f = p.f;
    out.push({ t, f, strength: p.strength });
  }
  return out;
}

/** A high-pass (two poles) at `hz`: the rumble under an engine that no phone plays and that eats the level. */
export function highpass(x, hz) {
  const w = (2 * Math.PI * hz) / RATE;
  const a = Math.sin(w) / (2 * Math.SQRT1_2);
  const c = Math.cos(w);
  const b0 = (1 + c) / 2 / (1 + a);
  const b1 = -(1 + c) / (1 + a);
  const a1 = (-2 * c) / (1 + a);
  const a2 = (1 - a) / (1 + a);
  const out = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

/** The same sound at one even level: each moment divided by how loud the quarter second round it is (a recording that swells and fades, made fit to loop). */
export function flatten(x, win = 0.25) {
  const w = Math.floor(win * RATE);
  const sq = new Float64Array(x.length + 1);
  for (let i = 0; i < x.length; i++) sq[i + 1] = sq[i] + x[i] * x[i];
  const all = Math.sqrt(sq[x.length] / x.length);
  const out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const a = Math.max(0, i - (w >> 1));
    const c = Math.min(x.length, i + (w >> 1));
    const env = Math.sqrt((sq[c] - sq[a]) / (c - a));
    out[i] = (x[i] * all) / Math.max(env, all * 0.25);
  }
  return out;
}

/** How unsteady the level is over a stretch: the spread of ten parts' levels against their mean (0 = dead level). */
export function wobble(x) {
  const n = 10;
  const part = Math.floor(x.length / n);
  const ls = [];
  for (let i = 0; i < n; i++) ls.push(level(x, i * part, (i + 1) * part).rms);
  const mean = ls.reduce((a, b) => a + b, 0) / n;
  return Math.sqrt(ls.reduce((a, b) => a + (b - mean) ** 2, 0) / n) / Math.max(1e-9, mean);
}

/** The best loop of about `len` seconds between t0 and t1: the start where the level is steadiest and the join best. */
export function pickLoop(x, len, t0, t1) {
  let best = null;
  const last = Math.max(t0, Math.min(t1, x.length / RATE - 0.15) - len - 0.15);
  for (let t = t0; t <= last + 1e-6; t += 0.2) {
    const l = loopOf(x, t, len);
    const score = l.match - 1.5 * wobble(l.loop);
    if (!best || score > best.score) best = { ...l, score, from: t };
  }
  if (!best) throw new Error(`no room for a ${len} s loop between ${t0} and ${t1}`);
  return best;
}
