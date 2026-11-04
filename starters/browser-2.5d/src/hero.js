/* Hero: the player's figure. Hero.make(rules, x, y); Hero.update(h, dt, Input, rules, world) moves him by the input's axis at the walk
   or the sprint, softly (accel), keeps him out of solids, turns him to his motion and counts the distance walked (the odometer that
   picks a walk frame by stride, so the feet never slide); Hero.draw(c, h, sheet) draws the Art Director's sheet when it is loaded and
   decoded, else a stand-in. Loads in Node (the test moves him without a canvas). */
var Hero = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  var Sheets = need('Sheets', './sheets.js');
  function make(rules, x, y) { return { x: x, y: y, vx: 0, vy: 0, face: Math.PI / 2, r: rules.r, h: rules.h, dist: 0, moving: false, sprinting: false, t: 0 }; }
  function update(h, dt, input, rules, world) {
    var ax = input.axis(), sp = input.held('sprint') && ax.moving ? rules.sprint : rules.walk, tx = ax.x * sp, ty = ax.y * sp;
    var k = Math.min(1, rules.accel / Math.max(1, sp) * dt);                    /* reaches the target speed in about speed/accel seconds */
    h.vx += (tx - h.vx) * k; h.vy += (ty - h.vy) * k;
    if (Math.abs(h.vx) < 0.5 && !ax.x) h.vx = 0; if (Math.abs(h.vy) < 0.5 && !ax.y) h.vy = 0;
    var nx = h.x + h.vx * dt, ny = h.y + h.vy * dt, p = world ? world.collide ? world.collide(nx, ny, h.r) : { x: nx, y: ny } : { x: nx, y: ny };
    h.dist += Math.hypot(p.x - h.x, p.y - h.y); h.x = p.x; h.y = p.y; h.t += dt;
    h.moving = Math.hypot(h.vx, h.vy) > 4; h.sprinting = h.moving && sp === rules.sprint;
    if (h.moving) h.face = Math.atan2(h.vy, h.vx);
    return h;
  }
  function draw(c, h, H) {                  /* H: a loaded sheet set (Sheets.load) or null */
    Sheets.shadow(c, h.x, h.y, h.r);
    if (H) {
      var clip = h.sprinting && H.meta.anims.run ? 'run' : (h.moving && H.meta.anims.walk ? 'walk' : 'idle'), a = H.meta.anims[clip];
      if (a) { var dir = Sheets.dirOf(H.meta, h.face), fr = a.stride && h.moving ? Sheets.frameByDistance(a, h.dist) : Sheets.frameAt(a, h.t); if (Sheets.draw(c, H, clip, dir, fr, h.x, h.y)) return; }
    }
    var bob = h.moving ? Math.sin(h.dist / 6) * 1.2 : 0, y = h.y + bob;                                          /* the stand-in: a body, a head, the facing */
    c.fillStyle = '#8a6a48'; c.strokeStyle = '#2b1d13'; c.lineWidth = 1.2;
    c.beginPath(); c.roundRect(h.x - 6, y - 26, 12, 22, 5); c.fill(); c.stroke();
    c.fillStyle = '#e4c29c'; c.beginPath(); c.arc(h.x, y - 31, 6, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#2b1d13'; c.lineWidth = 2; c.beginPath(); c.moveTo(h.x, y - 31); c.lineTo(h.x + Math.cos(h.face) * 7, y - 31 + Math.sin(h.face) * 3.5); c.stroke();
  }
  return { make: make, update: update, draw: draw };
})();
if (typeof module !== 'undefined') module.exports = Hero;
