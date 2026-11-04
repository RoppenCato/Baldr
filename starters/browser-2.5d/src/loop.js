/* Loop: the frame. One canvas at a fixed logical size (RULES.view, in units) scaled to the window with the aspect kept, a
   clamped dt (a tab that was hidden does not step the game an hour), the frame's parts timed for the frame log, and a pause
   when the page is hidden. Loop.start(canvas, update, draw) once; Loop.toLogical(mouseEvent); Loop.scale (pixels a unit now).
   The Survival game's lesson: the game's own work is a few ms; the rest is the browser drawing, shared with everything else
   on the computer, so measure a change in alternation with a near-empty frame (Loop.skip = true draws nothing). */
var Loop = (function () {
  var cv = null, ctx = null, W = 400, H = 250, scale = 1, ox = 0, oy = 0, last = 0, running = false, hidden = false;
  var api = { skip: false, scale: 1, W: W, H: H, dpr: 1, frames: 0, time: 0 };
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : (typeof window !== 'undefined' ? window[name] : null); }
  var Log = need('Log', './log.js');
  function fit() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), ww = window.innerWidth, wh = window.innerHeight;
    scale = Math.max(1, Math.floor(Math.min(ww / W, wh / H) * dpr) / dpr);                                   // whole device pixels a unit, never below 1
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    cv.style.width = Math.round(W * scale) + 'px'; cv.style.height = Math.round(H * scale) + 'px';
    ox = Math.round((ww - W * scale) / 2); oy = Math.round((wh - H * scale) / 2); cv.style.left = ox + 'px'; cv.style.top = oy + 'px';
    api.scale = scale; api.dpr = dpr; api.W = W; api.H = H;
  }
  function toLogical(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  var manual = false, fake = 0, tick = null;
  function runFrame(now) {
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now; api.time += dt; api.frames++;
    var t0 = performance.now();
    try { tick.update(dt); } catch (e) { if (Log) Log.err('update', e); }
    var t1 = performance.now();
    if (!api.skip) { ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); try { tick.draw(ctx, dt); } catch (e) { if (Log) Log.err('draw', e); } }
    var t2 = performance.now();
    if (Log) Log.frame(t2 - t0, { update: t1 - t0, draw: t2 - t1 });
  }
  function frame(now) { if (!running) return; runFrame(now); requestAnimationFrame(frame); }
  function start(canvas, update, draw, view) {
    cv = canvas; ctx = cv.getContext('2d'); W = view.w; H = view.h; tick = { update: update, draw: draw }; fit(); window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', function () { hidden = document.hidden; last = 0; });
    running = true;
    try { manual = /[?&]drive=1/.test(window.location.search); } catch (e) { manual = false; }   /* ?drive=1: no frames of its own; the AI steps them (Loop.step) so a hidden pane still moves */
    if (manual) runFrame(fake); else requestAnimationFrame(frame);
  }
  function step(n) { for (var i = 0; i < (n || 1); i++) { fake += 1000 / 60; runFrame(fake); } return api.frames; }
  api.start = start; api.step = step; api.toLogical = toLogical; api.stop = function () { running = false; }; api.ctx = function () { return ctx; }; api.canvas = function () { return cv; };
  api.manual = function () { return manual; };
  api.hidden = function () { return hidden; };
  return api;
})();
if (typeof module !== 'undefined') module.exports = Loop;
