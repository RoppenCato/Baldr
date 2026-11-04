/* Sfx: recorded sounds played with Web Audio. A sound set is one script, assets/sounds/<set>.js (tools/pack.js sounds), that sets
   window.__SFX[set] = { gain: { name: g }, files: { name_1: base64 } }: the same shape the Survival game's bundler writes, so its
   library bundles too. A script loads from file:// where a fetch of a WAV would not. Every <name>_N is a variation of <name>;
   play picks one, never the same twice running, at the sound's gain times v, its rate moved by up to RULES.sound.pitch so a run
   of blows is not one sound. Sfx.on = false plays nothing; ?mute=1 in the page's URL does the same (Robin hears the AI's
   browser pane and cannot silence it). No window at load time, so it loads in Node. */
var Sfx = (function () {
  var ctx = null, bufs = {}, gains = {}, last = {}, sets = {}, api = { on: true, vol: 0.5, pitch: 0.03 };
  function bytes(b64) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  function decode(ab) { return new Promise(function (res, rej) { var p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }); }
  function context() { if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function load(url) {                       /* adds the set's script and decodes every file once; a promise */
    var set = url.replace(/\?.*$/, '').replace(/^.*\//, '').replace(/\.js$/, ''); if (sets[set]) return sets[set];
    sets[set] = new Promise(function (res, rej) {
      var G = window.__SFX || (window.__SFX = {});
      function take() {
        var S = G[set]; delete G[set]; if (!S) { rej(new Error('no sound set ' + set)); return; }
        var jobs = []; context();
        Object.keys(S.gain || {}).forEach(function (k) { gains[k] = S.gain[k]; });
        Object.keys(S.files).forEach(function (f) { var nm = f.replace(/_\d+$/, ''); jobs.push(decode(bytes(S.files[f])).then(function (b) { (bufs[nm] || (bufs[nm] = [])).push(b); })); });
        Promise.all(jobs).then(function () { res(set); }, rej);
      }
      if (G[set]) take(); else { var s = document.createElement('script'); s.src = url; s.onload = take; s.onerror = function () { rej(new Error('cannot load ' + url)); }; document.head.appendChild(s); }
    });
    return sets[set];
  }
  function play(name, o) {                   /* a handle (truthy), or false when there is no such sound or sound is off */
    o = o || {}; var list = bufs[name]; if (!api.on || !list || !list.length || !ctx) return false;
    var i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === last[name]) i = (i + 1) % list.length; last[name] = i;
    var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = list[i];
    src.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (o.pitch != null ? o.pitch : api.pitch));
    g.gain.value = (gains[name] != null ? gains[name] : 1) * (o.v != null ? o.v : 1) * api.vol;
    src.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime + (o.delay || 0)); return { src: src, g: g };
  }
  function cut(h, fade) { if (!h || !ctx) return; var t = ctx.currentTime; h.g.gain.setTargetAtTime(0, t, (fade || 0.03) / 3); try { h.src.stop(t + (fade || 0.03) * 2); } catch (e) {} }
  function mutedByUrl() { try { return /[?&]mute=1/.test(window.location.search); } catch (e) { return false; } }
  return { load: load, play: play, cut: cut, has: function (n) { return !!(bufs[n] && bufs[n].length); }, names: function () { return Object.keys(bufs); }, context: context, mutedByUrl: mutedByUrl,
    get on() { return api.on; }, set on(v) { api.on = !!v; }, get vol() { return api.vol; }, set vol(v) { api.vol = v; }, setup: function (r) { if (r) { api.vol = r.master != null ? r.master : api.vol; api.pitch = r.pitch != null ? r.pitch : api.pitch; } } };
})();
if (typeof module !== 'undefined') module.exports = Sfx;
