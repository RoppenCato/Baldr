/* Loop: the frame. The game goes in whole steps, RULES.loop.steps of them a second whatever the screen does, and each frame is
   drawn at the right share between the last two (Loop.share, 0 to 1), so it is the same game at 30, 60 and 240 pictures a second and
   smooth on all of them. What moves remembers where it stood a step ago (Scene.before) and is drawn in between (Scene.between).
   The canvas fills the window: always RULES.view.h units high, as wide as the window is (between narrow and wide, then bars).
   Loop.start(canvas, update, draw, rules) once; Loop.toLogical(mouseEvent); Loop.step(n) for a test; Loop.skip = true draws nothing
   (measure a change against a near-empty frame). */
var Loop = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var Log = need('Log', './log.js');
  var cv = null, ctx = null, V = null, tick = null, running = false, manual = false, last = 0, fake = 0, left = 0, size = 1 / 120, most = 0.1;
  var api = { skip: false, scale: 1, share: 0, frames: 0, steps: 0, time: 0, start: start, step: step, advance: advance, frame: frame, toLogical: toLogical, stop: function () { running = false; }, manual: function () { return manual; } };
  function setup(update, draw, rules) { tick = { update: update, draw: draw }; V = rules.view; size = 1 / rules.loop.steps; most = rules.loop.most; last = left = 0; api.share = 0; api.time = 0; api.frames = api.steps = 0; }
  function fit() {                          /* the picture's width in units follows the window; every screen point is used */
    var dpr = window.devicePixelRatio || 1, ww = window.innerWidth, wh = window.innerHeight;
    V.w = Math.max(V.narrow, Math.min(V.wide, V.h * ww / wh));
    var s = Math.min(ww / V.w, wh / V.h); cv.width = Math.round(V.w * s * dpr); cv.height = Math.round(V.h * s * dpr);
    cv.style.width = V.w * s + 'px'; cv.style.height = V.h * s + 'px'; cv.style.left = (ww - V.w * s) / 2 + 'px'; cv.style.top = (wh - V.h * s) / 2 + 'px';
    api.scale = cv.height / V.h;            /* screen points a unit */
  }
  function toLogical(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * V.w, y: (e.clientY - r.top) / r.height * V.h }; }
  function advance(dt) {                    /* as many whole steps as the time holds; the rest waits for the next frame */
    left = Math.min(left + dt, most);
    while (left >= size - 1e-9) { left -= size; api.steps++; api.time += size; tick.update(size); }
    api.share = Math.max(0, Math.min(1, left / size));
  }
  function frame(now) {
    var dt = last ? Math.max(0, (now - last) / 1000) : 1 / 60, t0 = performance.now(), t1; last = now; api.frames++;
    try { advance(dt); } catch (e) { if (Log) Log.err('update', e); }
    t1 = performance.now();
    if (!api.skip && ctx) { ctx.setTransform(api.scale, 0, 0, api.scale, 0, 0); try { tick.draw(ctx, Math.min(dt, most)); } catch (e) { if (Log) Log.err('draw', e); } }
    if (Log) Log.frame(performance.now() - t0, { update: t1 - t0, draw: performance.now() - t1 });
  }
  function run(now) { if (!running) return; frame(now); requestAnimationFrame(run); }
  function start(canvas, update, draw, rules) {
    cv = canvas; ctx = cv.getContext('2d'); setup(update, draw, rules); fit(); window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', function () { last = 0; });   /* back from another tab: no leap */
    running = true; manual = /[?&]drive=1/.test(window.location.search);         /* ?drive=1: no frames of its own; a script steps them, so a hidden page moves too */
    if (manual) step(1); else requestAnimationFrame(run);
  }
  function step(n, hz) { for (var i = 0; i < (n || 1); i++) { fake += 1000 / (hz || 60); frame(fake); } return api.frames; }
  api.setup = setup;
  return api;
})();
if (typeof module !== 'undefined') module.exports = Loop;
