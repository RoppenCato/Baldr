// Plays what sounds.js names. Everything starts inside a press (the browser wants it so). ?mute=1: nothing at all, for tests.
// A sound that goes on is kept alive by asking for it each frame and fades by itself when nobody does, so nothing is left droning.
import { HUMS, SOUNDS } from '../sounds.js';
let ac = null, out = null, muted = false, off = false, win = null, packs = null, loading = false;
const bufs = {}, last = {}, voices = {}, loops = {};
export const asked = {}; // how often each was asked for, heard or not: what a test looks at

export function init(w) { win = w; muted = /[?&]mute=1/.test(w.location.search); }
export const isOff = () => off;
export function turnOff(v) { off = v; if (out) out.gain.setTargetAtTime(v ? 0 : 0.7, ac.currentTime, 0.03); }
export function unlock() {
  if (muted || !win) return;
  const AC = win.AudioContext || win.webkitAudioContext;
  if (!AC) return;
  if (!ac) { ac = new AC(); out = ac.createGain(); out.gain.value = off ? 0 : 0.7; out.connect(ac.destination); load(); }
  if (ac.state === 'suspended' && !win.document.hidden) ac.resume();
}
export function rest(v) { if (ac) { if (v) ac.suspend(); else ac.resume(); } } // a hidden page is silent
async function load() { // sounds/index.json: { name: { files, gain, loop } }; a packed page carries it all inside itself
  if (loading) return;
  loading = true;
  try {
    packs = win.PACK?.sounds ?? await (await win.fetch('sounds/index.json')).json();
    await Promise.all(Object.entries(packs).flatMap(([name, p]) => p.files.map(async (f) => {
      const raw = f.startsWith('data:') ? Uint8Array.from(win.atob(f.slice(f.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer : await (await win.fetch('sounds/' + f)).arrayBuffer();
      (bufs[name] ??= []).push(await ac.decodeAudioData(raw));
    })));
  } catch { /* the coded ones play */ }
}
// Where a recording begins to play. `skip` in sounds.js says it outright; else a sound that answers a press (`press`) begins just before it is loud
// (`loud` in the library's index: seconds, one for all takes or one for each). A roar that draws breath first would come after the thumb.
export function head(row, pack, take = 0) { if (row?.skip !== undefined) return row.skip; const l = Array.isArray(pack?.loud) ? pack.loud[take] ?? Math.min(...pack.loud) : pack?.loud; return row?.press && l > 0.03 ? l - 0.015 : 0; }
let hiss = null;
function noise() {
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return hiss;
}
const ready = () => ac && !muted && ac.state === 'running';
export function play(name, { pitch = 1, vol = 1, wait = 0 } = {}) {
  asked[name] = (asked[name] || 0) + 1;
  if (!ready()) return;
  const now = ac.currentTime + wait;
  if (last[name] && now - last[name].t < 0.03) return; // two at once are only loud
  const b = bufs[name];
  if (b?.length) {
    let n = Math.floor(Math.random() * b.length);
    if (b.length > 1 && n === last[name]?.n) n = (n + 1) % b.length; // never the same take twice in a row
    last[name] = { t: now, n };
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b[n]; s.playbackRate.value = pitch * (0.96 + Math.random() * 0.08); const v = (packs[name].gain ?? 1) * vol, skip = head(SOUNDS[name], packs[name], n); if (skip) { g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + 0.006); } else g.gain.value = v; s.connect(g).connect(out); s.start(now, Math.min(skip, b[n].duration * 0.8));
    return;
  }
  last[name] = { t: now };
  for (const p of SOUNDS[name]?.code ?? []) {
    const at = now + 0.003 + (p.at || 0), g = ac.createGain(), [f0, f1] = Array.isArray(p.f) ? p.f : [p.f, p.f];
    let src, tone;
    if (p.w === 'noise') { src = ac.createBufferSource(); src.buffer = noise(); src.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; tone = lp.frequency; src.connect(lp).connect(g); } else { src = ac.createOscillator(); src.type = p.w; tone = src.frequency; src.connect(g); }
    tone.setValueAtTime(f0 * pitch, at);
    if (f1 !== f0) tone.exponentialRampToValueAtTime(Math.max(20, f1 * pitch), at + p.t);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(Math.max(0.0002, p.v * vol), at + Math.min(p.t / 2, 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, at + p.t);
    g.connect(out); src.start(at, p.w === 'noise' ? Math.random() * 0.5 : 0); src.stop(at + p.t + 0.03);
  }
}
export function hum(name, { pitch = 1, vol = 1, open = 1 } = {}) {
  asked[name] = (asked[name] || 0) + 1;
  if (!ready()) return;
  const h = HUMS[name], now = ac.currentTime;
  let v = voices[name];
  if (!v) {
    const g = ac.createGain(), srcs = [];
    g.gain.value = 0; g.connect(out);
    let into = g, cut = null;
    if (h.cut) { cut = ac.createBiquadFilter(); cut.type = 'lowpass'; cut.Q.value = h.q || 1; cut.connect(g); into = cut; }
    if (bufs[name]?.length) { const s = ac.createBufferSource(); s.buffer = bufs[name][0]; s.loop = true; s.connect(into); s.start(); srcs.push({ s, p: s.playbackRate, f: 1 }); } else for (const p of h.parts) {
      const pg = ac.createGain();
      let s, q;
      pg.gain.value = p.v; pg.connect(into);
      if (p.w === 'noise') { s = ac.createBufferSource(); s.buffer = noise(); s.loop = true; const fl = ac.createBiquadFilter(); fl.type = p.band ? 'bandpass' : 'lowpass'; if (p.band) fl.Q.value = p.band; s.connect(fl).connect(pg); q = fl.frequency; } else { s = ac.createOscillator(); s.type = p.w; s.connect(pg); q = s.frequency; }
      s.start(); srcs.push({ s, p: q, f: p.f });
    }
    v = voices[name] = { g, cut, srcs };
  }
  v.last = now;
  for (const s of v.srcs) s.p.setTargetAtTime(s.f * pitch, now, 0.05);
  if (v.cut) v.cut.frequency.setTargetAtTime(h.cut[0] + (h.cut[1] - h.cut[0]) * open, now, 0.08);
  v.g.gain.setTargetAtTime(h.v * vol, now, 0.08);
}
// The bed of a place and the music: recordings that go round without a seam.
export function loop(name, vol) {
  if (!ready() || !bufs[name]?.length) return;
  if (!loops[name]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[name][0]; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); loops[name] = g; }
  loops[name].gain.setTargetAtTime((packs[name].gain ?? 0.5) * vol, ac.currentTime, 0.6);
}
// Music that is played through and then lets the place be heard for a while.
let songAt = 0, song = null;
export function music(name, vol) {
  if (!ready() || !bufs[name]?.length) return;
  if (song) { song.g.gain.setTargetAtTime((packs[name].gain ?? 0.5) * vol, ac.currentTime, 0.8); return; }
  songAt ||= ac.currentTime + 2; if (ac.currentTime < songAt) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[name][0]; g.gain.value = 0; s.connect(g).connect(out); s.start(); song = { g }; s.onended = () => { song = null; songAt = ac.currentTime + 25 + Math.random() * 40; };
}
export function tick() { // once a frame: what nobody asked for lately fades and is let go
  if (!ac) return;
  for (const n in voices) {
    const v = voices[n], idle = ac.currentTime - v.last;
    if (idle > 0.12) v.g.gain.setTargetAtTime(0, ac.currentTime, 0.05);
    if (idle > 2) { for (const s of v.srcs) s.s.stop(); v.g.disconnect(); delete voices[n]; }
  }
}
