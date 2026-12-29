/* Music: one song that goes round without a gap. A song is one script, assets/music/<name>.js (tools/pack.mjs), with window.__MUSIC[name]
   = { data, frames, rate, gain }: it is unpacked once and played from sample 0 to `frames`, so the join falls where the composer put it,
   whatever silence the file's maker added at its end. Music.want('journey'), Music.want(null); Music.tick() each picture. Loads in Node. */
var Music = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Sfx = need('Sfx', './sfx.js'), Log = need('Log', './log.js'), songs = {}; let cur = null, wanted = null, on = true, vol = 0.35;
  const loopEnd = (M, long) => (M.frames && M.rate ? Math.min(long, M.frames / M.rate) : long);       /* seconds */
  function load(name) {
    if (songs[name]) return; const S = songs[name] = { buffer: null, end: 0, gain: 1 };
    (async function () { const all = window.__MUSIC || (window.__MUSIC = {}); if (!all[name]) await Sfx.script('assets/music/' + name + '.js'); const M = all[name]; delete all[name]; const b = await Sfx.context().decodeAudioData(Sfx.bytes(M.data)); S.end = loopEnd(M, b.duration); S.gain = M.gain || 1; S.buffer = b; })().catch((e) => Log.err('music ' + name, e));   /* the game goes on without */
  }
  function stop(slow) { if (!cur) return; const c = Sfx.context(), t = c.currentTime; cur.g.gain.setTargetAtTime(0, t, slow || 0.3); cur.s.stop(t + (slow || 0.3) * 5); cur = null; }
  function tick() {
    if (!Sfx.ready()) return; if (!on || !wanted) { stop(); return; } load(wanted); const S = songs[wanted]; if (cur && cur.name !== wanted) stop(); if (cur || !S.buffer) return;
    const c = Sfx.context(), s = c.createBufferSource(), g = c.createGain(); s.buffer = S.buffer; s.loop = true; s.loopStart = 0; s.loopEnd = S.end; g.gain.value = 0; g.gain.setTargetAtTime(S.gain * vol, c.currentTime, 0.5); s.connect(g); g.connect(Sfx.out()); s.start(); cur = { name: wanted, s: s, g: g };
  }
  return { want: (n) => { wanted = n && n !== 'none' ? n : null; }, tick: tick, loopEnd: loopEnd, playing: () => (cur ? cur.name : null), get on() { return on; }, set on(v) { on = !!v; }, setup: (r) => { vol = r.music; } };
})();
if (typeof module !== 'undefined') module.exports = Music;
