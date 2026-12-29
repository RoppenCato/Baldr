/* Sfx: sounds through Web Audio. A set is one script, assets/sounds/<set>.js (tools/pack.mjs), with window.__SFX[set] = { gain, files }:
   a script loads from a page opened off the disk, where a fetch would not. Every <name>_N is another take of <name>: play picks one,
   never the same twice running, at a slightly other pitch. Sfx.play('hit', { v, rate, pan }); Sfx.level('wind', 0.5): a loop that glides
   to that loudness and stops at 0. Nothing sounds before the first press (the browser's rule), nor with ?mute=1. Loads in Node. */
var Sfx = (function () {
  let ctx = null, out = null, on = true, vol = 0.8, pitch = 0.03; const bufs = {}, gains = {}, last = {}, sets = {}, loops = {}, seen = {};
  function bytes(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  function context() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = vol; const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 6; out.connect(c); c.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function script(url) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = () => rej(new Error('cannot load ' + url)); document.head.appendChild(s); }); }
  function load(set) {                       /* a promise: each file unpacked once */
    return sets[set] || (sets[set] = (async function () { const all = window.__SFX || (window.__SFX = {}); if (!all[set]) await script('assets/sounds/' + set + '.js'); const S = all[set]; delete all[set]; Object.assign(gains, S.gain); context(); await Promise.all(Object.keys(S.files).map(async (f) => { const nm = f.replace(/_\d+$/, ''), b = await ctx.decodeAudioData(bytes(S.files[f])); (bufs[nm] || (bufs[nm] = [])).push(b); })); })());
  }
  function play(name, o) {
    o = o || {}; const list = bufs[name]; if (!on || !ctx || ctx.state !== 'running') return false; if (!list) { seen[name] = 1; return false; }
    let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === last[name]) i = (i + 1) % list.length; last[name] = i;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = list[i]; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * pitch); g.gain.value = (gains[name] === undefined ? 1 : gains[name]) * (o.v === undefined ? 1 : o.v);
    s.connect(g); if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, o.pan)); g.connect(p); p.connect(out); } else g.connect(out); s.start(ctx.currentTime + (o.delay || 0)); return true;
  }
  function level(name, v) {
    const list = bufs[name]; let h = loops[name]; if (!ctx || !list || ctx.state !== 'running') return; v = on ? v * (gains[name] === undefined ? 1 : gains[name]) : 0;
    if (!h && v > 0.001) { h = loops[name] = { s: ctx.createBufferSource(), g: ctx.createGain(), v: 0 }; h.s.buffer = list[0]; h.s.loop = true; h.g.gain.value = 0; h.s.connect(h.g); h.g.connect(out); h.s.start(); }
    if (h && Math.abs(h.v - v) > 0.001) { h.v = v; h.g.gain.setTargetAtTime(v, ctx.currentTime, 0.4); if (v <= 0.001) { h.s.stop(ctx.currentTime + 2.5); delete loops[name]; } }
  }
  return { load: load, play: play, level: level, context: context, script: script, bytes: bytes, out: () => out, ready: () => !!ctx && ctx.state === 'running', has: (n) => !!bufs[n], missing: () => Object.keys(seen), rest: () => { if (ctx) ctx.suspend(); }, wake: () => { if (ctx) ctx.resume(); },
    get on() { return on; }, set on(v) { on = !!v; }, setup: (r) => { vol = r.master; pitch = r.pitch; if (out) out.gain.value = vol; } };
})();
if (typeof module !== 'undefined') module.exports = Sfx;
