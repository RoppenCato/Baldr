/* Loop: the clock and the canvas. The game goes in whole steps, RULES.loop.hz a second whatever the screen does, and each picture is
   drawn at its share between the last two (Loop.share, 0 to 1): the same game at 30, 60 and 240 pictures a second, and smooth on all.
   What moves keeps where it stood a step ago (x.before); src/game.js blends. The canvas fills the window: always view.h units from top
   to bottom (view.phone on a low screen), as wide as the window is, between wMin and wMax. ?drive=1: no pictures of its own; a script
   steps it (Loop.step(n, hz)), so a page nobody sees moves too. The same bones as starters/browser-2.5d. Loads in Node. */
var Loop = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Log = need('Log', './log.js');
  let cv = null, ctx = null, V = null, tick = null, running = false, last = 0, fake = 0, left = 0, size = 1 / 120, most = 12;
  const api = { share: 0, scale: 1, frames: 0, steps: 0, skip: false, manual: false, view: { w: 400, h: 250, phone: false }, fps: 0, setup: setup, start: start, step: step, advance: advance, frame: frame, fit: fit, size: sizeOf, stop: () => { running = false; } };

  function setup(update, draw, rules) { tick = { update: update, draw: draw }; V = rules.view; size = 1 / rules.loop.hz; most = rules.loop.most; last = left = 0; api.share = api.frames = api.steps = 0; }
  function sizeOf(v, ww, wh) {               /* a window of ww by wh points: how many units it shows and how large one is */
    const phone = wh < 560, h = phone ? v.phone : v.h, w = Math.max(v.wMin, Math.min(v.wMax, h * ww / wh)), s = Math.min(ww / w, wh / h);
    return { w: w, h: h, s: s, phone: phone, left: (ww - w * s) / 2, top: (wh - h * s) / 2 };
  }
  function fit() {
    const q = sizeOf(V, window.innerWidth, window.innerHeight), d = Math.min(V.dpr, window.devicePixelRatio || 1), W = Math.round(q.w * q.s * d), H = Math.round(q.h * q.s * d);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = q.w * q.s + 'px'; cv.style.height = q.h * q.s + 'px'; cv.style.left = q.left + 'px'; cv.style.top = q.top + 'px'; Object.assign(api.view, q); api.scale = H / q.h; if (api.onFit) api.onFit(api.view);
  }
  function advance(dt) {                     /* as many whole steps as the time holds; the rest waits. A page that slept does not run it all in */
    left = Math.min(left + dt, most * size); while (left >= size - 1e-9) { left -= size; api.steps++; tick.update(size); } api.share = Math.max(0, Math.min(1, left / size));
  }
  function frame(now) {
    const dt = last ? Math.max(0, (now - last) / 1000) : 1 / 60, t0 = performance.now(); let t1 = t0; last = now; api.frames++; if (dt > 0) api.fps += (1 / dt - api.fps) * 0.05;
    try { advance(dt); } catch (e) { Log.err('update', e); }
    t1 = performance.now(); if (!api.skip && ctx) { ctx.setTransform(api.scale, 0, 0, api.scale, 0, 0); try { tick.draw(ctx, Math.min(dt, 0.1)); } catch (e) { Log.err('draw', e); } }
    Log.frame(performance.now() - t0, { update: t1 - t0, draw: performance.now() - t1 });
  }
  function run(now) { if (!running) return; frame(now); requestAnimationFrame(run); }
  function start(canvas, update, draw, rules) {
    cv = canvas; ctx = cv.getContext('2d', { alpha: false }); setup(update, draw, rules); fit(); window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', () => { last = 0; });                               /* back from another tab: no leap */
    running = true; api.manual = /[?&]drive=1/.test(window.location.search); if (api.manual) step(1); else requestAnimationFrame(run);
  }
  function step(n, hz) { for (let i = 0; i < (n || 1); i++) { fake += 1000 / (hz || 60); frame(fake); } return api.frames; }
  return api;
})();
if (typeof module !== 'undefined') module.exports = Loop;
