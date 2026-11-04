/* World: a seeded world of things with a painted ground. World.make(rules) lays trees and rocks from a seed (the same seed, the same
   world: a save's layout key is made of it); World.collide(w, x, y, r) keeps a figure out of the solid ones; World.near(w, x, y, d)
   finds the nearest thing; World.drawGround paints the ground as soft blotches (the Survival game's rule: the ground never looks
   square); World.drawThing draws a stand-in for a thing that has no picture yet (a tree, a rock). Loads in Node. */
var World = (function () {
  function rng(seed) { var a = seed >>> 0; return function () { a += 0x6D2B79F5; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var KINDS = { tree: { r: 7, hp: 3, name: 'a tree', gives: 'wood', solid: true }, rock: { r: 9, hp: 4, name: 'a rock', gives: 'stone', solid: true } };
  function make(rules) {
    var R = rng(rules.seed), w = { w: rules.w, h: rules.h, seed: rules.seed, things: [], blots: [] }, i, t;
    function spot(r) { for (var k = 0; k < 20; k++) { var x = 60 + R() * (w.w - 120), y = 60 + R() * (w.h - 120); if (Math.hypot(x - w.w / 2, y - w.h / 2) < 90) continue; if (!w.things.some(function (q) { return Math.hypot(q.x - x, q.y - y) < q.r + r + 14; })) return { x: x, y: y }; } return null; }
    for (i = 0; i < rules.trees; i++) { t = spot(KINDS.tree.r); if (t) w.things.push({ kind: 'tree', x: t.x, y: t.y, r: KINDS.tree.r, hp: KINDS.tree.hp, v: Math.floor(R() * 3), s: 0.85 + R() * 0.3 }); }
    for (i = 0; i < rules.rocks; i++) { t = spot(KINDS.rock.r); if (t) w.things.push({ kind: 'rock', x: t.x, y: t.y, r: KINDS.rock.r, hp: KINDS.rock.hp, v: Math.floor(R() * 3), s: 0.8 + R() * 0.4 }); }
    for (i = 0; i < Math.round(w.w * w.h / 9000); i++) w.blots.push({ x: R() * w.w, y: R() * w.h, r: 18 + R() * 40, k: Math.floor(R() * 3) });   /* the ground's darker and lighter patches */
    return w;
  }
  function layoutKey(rules) { return rules.w + 'x' + rules.h + ':' + rules.seed + ':' + rules.trees + ':' + rules.rocks; }
  function collide(w, x, y, r) {            /* pushes a point out of every solid thing; returns the new point */
    for (var i = 0; i < w.things.length; i++) { var t = w.things[i]; if (!KINDS[t.kind].solid) continue; var dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy), m = t.r + r; if (d < m && d > 0.001) { x = t.x + dx / d * m; y = t.y + dy / d * m; } }
    x = Math.max(r, Math.min(w.w - r, x)); y = Math.max(r, Math.min(w.h - r, y));
    return { x: x, y: y };
  }
  function near(w, x, y, d) { var best = null, bd = d; for (var i = 0; i < w.things.length; i++) { var t = w.things[i], q = Math.hypot(t.x - x, t.y - y) - t.r; if (q < bd) { bd = q; best = t; } } return best; }
  function remove(w, t) { var i = w.things.indexOf(t); if (i >= 0) w.things.splice(i, 1); }
  var GROUND = ['#6f9a4a', '#5f8a40', '#7aa552', '#86ae5a'];
  function drawGround(c, w, cam, view) {
    c.fillStyle = GROUND[0]; c.fillRect(cam.x - view.w / 2 - 2, cam.y - view.h / 2 - 2, view.w + 4, view.h + 4);
    for (var i = 0; i < w.blots.length; i++) { var b = w.blots[i]; if (Math.abs(b.x - cam.x) > view.w / 2 + b.r || Math.abs(b.y - cam.y) > view.h / 2 + b.r) continue; c.fillStyle = GROUND[1 + b.k]; c.beginPath(); c.ellipse(b.x, b.y, b.r, b.r * 0.6, 0, 0, Math.PI * 2); c.fill(); }
  }
  function drawThing(c, t) {                 /* stand-ins until the Art Director's pictures come: never the final look */
    var s = t.s || 1;
    c.save(); c.globalAlpha = 0.22; c.fillStyle = '#1a2440'; c.beginPath(); c.ellipse(t.x + 4 * s, t.y + 2, 12 * s, 5 * s, 0, 0, Math.PI * 2); c.fill(); c.restore();
    if (t.kind === 'tree') {
      c.fillStyle = '#5a3d26'; c.fillRect(t.x - 2.5 * s, t.y - 18 * s, 5 * s, 18 * s);
      c.fillStyle = ['#3f7a3a', '#467f3c', '#3a7036'][t.v]; c.strokeStyle = '#243a20'; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(t.x, t.y - 26 * s, 14 * s, 16 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      c.fillStyle = ['#8d8f92', '#7f8286', '#999ca0'][t.v]; c.strokeStyle = '#4a4c50'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(t.x - 9 * s, t.y + 2); c.lineTo(t.x - 6 * s, t.y - 8 * s); c.lineTo(t.x + 2 * s, t.y - 11 * s); c.lineTo(t.x + 9 * s, t.y - 4 * s); c.lineTo(t.x + 7 * s, t.y + 3); c.closePath(); c.fill(); c.stroke();
    }
  }
  return { KINDS: KINDS, rng: rng, make: make, layoutKey: layoutKey, collide: collide, near: near, remove: remove, drawGround: drawGround, drawThing: drawThing };
})();
if (typeof module !== 'undefined') module.exports = World;
