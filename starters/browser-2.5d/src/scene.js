/* Scene: the eye and the one draw list. Everything that stands is drawn in one list sorted by the y of its foot (north of a tree is
   behind it, south of it in front): the 2.5D rule. The eye is never rounded to whole units: that is a jump of several screen points.
     Scene.before(o)            at the start of a step: remember where it stood
     Scene.between(o, share)    before drawing: o.sx, o.sy are where it is seen
     Scene.follow(cam, target, dt, rules, world, view)
     Scene.begin(c, cam, view); Scene.add(y, item); Scene.flush(c); Scene.end(c)      an item has draw(c) and, to throw a shadow, foot
   Loads in Node. */
var Scene = (function () {
  var items = [];
  function before(o) { o.px = o.x; o.py = o.y; }
  function between(o, share) { if (o.px == null) before(o); o.sx = o.px + (o.x - o.px) * share; o.sy = o.py + (o.y - o.py) * share; return o; }
  function follow(cam, target, dt, rules, world, view) {      /* rules.lead: units ahead of him at rules.full (his walk) or faster; it swings round softly */
    var vx = target.vx || 0, vy = target.vy || 0, sp = Math.hypot(vx, vy), ahead = sp > 1 ? rules.lead * Math.min(1, sp / (rules.full || 78)) / sp : 0;
    var turn = 1 - Math.exp(-dt / Math.max(0.001, rules.turn || 0.001)), k = 1 - Math.exp(-dt / Math.max(0.001, rules.lag));
    cam.lx = (cam.lx || 0) + (vx * ahead - (cam.lx || 0)) * turn; cam.ly = (cam.ly || 0) + (vy * ahead - (cam.ly || 0)) * turn;
    cam.x += (target.x + cam.lx - cam.x) * k; cam.y += (target.y + cam.ly - cam.y) * k;
    return hold(cam, world, view);
  }
  function hold(cam, world, view) {         /* never past the edge of the world */
    if (world) { cam.x = Math.max(view.w / 2, Math.min(world.w - view.w / 2, cam.x)); cam.y = Math.max(view.h / 2, Math.min(world.h - view.h / 2, cam.y)); }
    return cam;
  }
  function begin(c, cam, view) { c.save(); c.translate(view.w / 2 - cam.sx, view.h / 2 - cam.sy); items.length = 0; }
  function add(y, item) { item.y = y; items.push(item); }
  function flush(c) { items.sort(function (a, b) { return a.y - b.y; }); for (var i = 0; i < items.length; i++) items[i].draw(c); }
  function end(c) { c.restore(); }
  function toWorld(cam, view, x, y) { return { x: x - view.w / 2 + cam.sx, y: y - view.h / 2 + cam.sy }; }
  function toScreen(cam, view, x, y) { return { x: x + view.w / 2 - cam.sx, y: y + view.h / 2 - cam.sy }; }
  return { before: before, between: between, follow: follow, hold: hold, begin: begin, add: add, flush: flush, end: end, toWorld: toWorld, toScreen: toScreen, items: items };
})();
if (typeof module !== 'undefined') module.exports = Scene;
