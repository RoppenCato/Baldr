/* Scene: the camera and the one draw list. Everything in the world is drawn in one list sorted by its ground y (a figure north of
   a tree is behind it, south of it in front), the 2.5D rule. Scene.follow(cam, target, dt, rules, world) moves the camera softly
   and keeps it inside the world; Scene.begin(ctx, cam, view) sets the world transform; Scene.add(y, fn) queues a drawing;
   Scene.flush(ctx) sorts and draws; Scene.end(ctx). Scene.visible(cam, view, x, y, margin) culls. Loads in Node. */
var Scene = (function () {
  var items = [];
  function follow(cam, target, dt, rules, world, view) {
    var want = { x: target.x + (target.vx || 0) * rules.lead / Math.max(1, rules.lead), y: target.y + (target.vy || 0) * rules.lead / Math.max(1, rules.lead) };
    var k = 1 - Math.exp(-dt / Math.max(0.001, rules.lag));
    cam.x += (want.x - cam.x) * k; cam.y += (want.y - cam.y) * k;
    if (world) { cam.x = Math.max(view.w / 2, Math.min(world.w - view.w / 2, cam.x)); cam.y = Math.max(view.h / 2, Math.min(world.h - view.h / 2, cam.y)); }
    return cam;
  }
  function begin(c, cam, view) { c.save(); c.translate(Math.round(view.w / 2 - cam.x), Math.round(view.h / 2 - cam.y)); items.length = 0; }
  function add(y, fn) { items.push({ y: y, fn: fn }); }
  function flush(c) { items.sort(function (a, b) { return a.y - b.y; }); for (var i = 0; i < items.length; i++) items[i].fn(c); items.length = 0; }
  function end(c) { c.restore(); }
  function visible(cam, view, x, y, m) { m = m || 40; return Math.abs(x - cam.x) < view.w / 2 + m && Math.abs(y - cam.y) < view.h / 2 + m; }
  function toWorld(cam, view, sx, sy) { return { x: sx - view.w / 2 + cam.x, y: sy - view.h / 2 + cam.y }; }
  function toScreen(cam, view, x, y) { return { x: x + view.w / 2 - cam.x, y: y + view.h / 2 - cam.y }; }
  return { follow: follow, begin: begin, add: add, flush: flush, end: end, visible: visible, toWorld: toWorld, toScreen: toScreen, count: function () { return items.length; } };
})();
if (typeof module !== 'undefined') module.exports = Scene;
