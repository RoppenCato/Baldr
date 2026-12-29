/* Hero: the player's figure and what he can do: go, sprint, strike (two blows in turn), guard, dodge. Hero.make(rules, x, y);
   Hero.update(h, dt, input, rules, world, tilt, out) once a step: moves him softly (accel), keeps him out of what is solid, and says what
   happened in out: { swing, land, dodge, step }. The game decides whom a blow hits (src/foes.js). Hero.draw(c, h) draws the Art Director's sheet.
   North and south he covers less of the picture for the same walk (tilt), and h.dist counts his steps so that the feet never slide.
   Loads in Node (the tests move him without a canvas). */
var Hero = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var Sheets = need('Sheets', './sheets.js'), CLIP = { sword: ['attack1', 'attack2'], axe: ['attack1', 'attack2'], staff: ['attack1', 'attack2'], spear: ['thrust', 'thrust'], fists: ['attack1', 'attack2'] };
  function make(rules, x, y) { return { x: x, y: y, vx: 0, vy: 0, face: Math.PI / 2, look: Math.PI / 2, r: rules.r, hp: rules.hp, max: rules.hp, dist: 0, foot: 0, moving: false, sprinting: false, t: 0, still: 0, act: null, at: 0, blow: 0, landed: false, safe: 0, rest: 0, hurt: 0, sore: 99, queued: false, dead: 0 }; }
  function turn(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * Math.min(1, k); }
  function strike(h, rules, aim) { h.act = 'strike'; h.at = 0; h.landed = false; h.blow = 1 - h.blow; h.queued = false; if (aim != null) h.face = aim; }
  function update(h, dt, input, rules, world, tilt, out) {
    out = out || {}; tilt = tilt || 1; h.t += dt; h.sore += dt; h.rest -= dt; h.safe -= dt; h.hurt -= dt;
    if (h.dead) { h.dead += dt; h.vx = h.vy = 0; h.moving = false; return h; }
    if (h.hp < h.max && h.sore > rules.mendAfter) h.hp = Math.min(h.max, h.hp + rules.mend * dt);
    var ax = input.axis(), can = out.can || function () { return true; }, guard = can('guard') && input.held('guard') && h.act !== 'dodge' && h.act !== 'strike', aim = out.aim ? out.aim() : null, speed = rules.walk, fx = ax.x, fy = ax.y;
    h.guard = guard; h.sprinting = false;
    if (can('dodge') && input.pressed('dodge') && h.act !== 'dodge' && h.rest <= 0 && !(h.act === 'strike' && !h.landed)) { h.act = 'dodge'; h.at = 0; h.safe = rules.safe; h.way = ax.moving ? Math.atan2(ax.y, ax.x) : h.face; h.face = h.way; out.dodge = true; }
    if (can('strike') && input.pressed('strike')) { if (!h.act) { strike(h, rules, aim); out.swing = true; } else if (h.act === 'strike' && h.at > rules.lands) h.queued = true; else if (h.act === 'dodge') h.queued = true; }
    if (h.act) {
      h.at += dt;
      if (h.act === 'dodge') { fx = Math.cos(h.way); fy = Math.sin(h.way); speed = rules.dodgeSpeed * (1 - 0.45 * h.at / rules.dodge); if (h.at >= rules.dodge) { h.act = null; h.rest = rules.dodgeRest; } }
      else { fx = fy = 0; speed = 0; if (h.at < rules.lands) { fx = Math.cos(h.face); fy = Math.sin(h.face); speed = rules.step / rules.lands; } else if (!h.landed) { h.landed = true; out.land = true; }
        if (h.at >= rules.strike * (h.queued ? 0.72 : 1)) h.act = null; }
      if (!h.act && h.queued) { strike(h, rules, aim); out.swing = true; }
    } else if (h.hurt > 0) speed *= 0.4;
    else if (guard) speed *= rules.guardWalk;
    else if (can('sprint') && input.held('sprint') && ax.moving) { speed = rules.sprint; h.sprinting = true; }
    if (world && world.wade && world.wade(h.x, h.y)) speed *= rules.wade;
    var tx = fx * speed, ty = fy * speed, k = h.act ? Math.min(1, dt * 30) : 1 - Math.exp(-rules.accel / rules.walk * dt);
    h.vx += (tx - h.vx) * k; h.vy += (ty - h.vy) * k; if (!ax.moving && !h.act && Math.hypot(h.vx, h.vy) < 1) h.vx = h.vy = 0;
    var nx = h.x + h.vx * dt, ny = h.y + h.vy * tilt * dt, p = world && world.collide ? world.collide(nx, ny, h.r, h.x, h.y) : { x: nx, y: ny }, went = Sheets.paced(null, p.x - h.x, p.y - h.y);
    h.dist += went; h.foot += went; h.x = p.x; h.y = p.y; h.moving = Math.hypot(h.vx, h.vy) > 6 && went > dt * 3; h.still = h.moving || h.act ? 0 : h.still + dt;
    if (!h.act && ax.moving && !(guard && aim != null)) h.face = Math.atan2(ax.y, ax.x); else if (guard && aim != null) h.face = aim;
    h.look = turn(h.look, h.face, dt * (h.act ? 40 : rules.turn));
    if (h.foot > (rules.stepLen || 26) * (h.sprinting ? 1.25 : 1) && !h.act) { h.foot = 0; out.step = true; }
    return h;
  }
  function blowAt(h, rules) { return { x: h.x, y: h.y, face: h.face, reach: rules.reach, arc: rules.arc, blow: rules.blow }; }
  function hurt(h, dmg, rules) { h.hp = Math.max(0, h.hp - dmg); h.hurt = rules.hurt; h.sore = 0; if (h.act === 'strike') h.act = null; if (h.hp <= 0) { h.dead = 0.001; h.act = null; } }

  function clipOf(h, rules) {                 /* which clip and frame he is in: [clip, frame number given its row] */
    var w = CLIP[rules.weapon] || CLIP.sword; if (h.dead) return ['death', function (a) { return Math.min(a.frames - 1, Math.floor(h.dead / 1.1 * a.frames)); }];
    if (h.act === 'strike') return [w[h.blow], function (a) { return Sheets.through(a, h.at, rules.lands, rules.strike); }];
    if (h.act === 'dodge') return ['slide', function (a) { return Math.min(a.frames - 1, Math.floor(h.at / rules.dodge * a.frames)); }];
    if (h.hurt > 0 && !h.moving) return ['hit', function (a) { return Math.min(a.frames - 1, Math.floor((1 - h.hurt / rules.hurt) * a.frames)); }];
    if (h.guard) return h.moving ? ['block_walk', function (a) { return Sheets.byDistance(a, h.dist); }] : ['block', function (a) { return Math.min(a.frames - 1, 2); }];
    if (h.moving) return [h.sprinting ? 'run' : 'jog', function (a) { return Sheets.byDistance(a, h.dist); }];
    return ['idle', function (a) { return Sheets.byTime(a, h.t); }];
  }
  function layers(dir, o) {                   /* a hand that is on the far side of him is drawn before his beard and hair, one on the near side last */
    var l = ['base', 'cloth'], near = dir === 0 || dir >= 5, w = o.weapon && o.weapon !== 'fists' ? o.weapon : null;
    if (w && !near) l.push(w); if (o.shield && dir > 3) l.push('shield'); l.push('top'); if (o.helm) l.push('helm'); if (o.shield && dir <= 3) l.push('shield'); if (w && near) l.push(w); return l;
  }
  function person(c, H, q, clip, frame, x, y, look, o) {   /* any man of this kit: q remembers the last clip that was whole, and shows it until the new one is there */
    var dir = Sheets.dirOf(H.meta, look), a = H.meta.anims[clip], ls = layers(dir, o), t = { cloth: o.tint };
    if (a && Sheets.draw(c, H, clip, dir, frame(a), x, y, { layers: ls, tint: t, size: o.size })) { q.shown = clip; return true; }
    a = q.shown && H.meta.anims[q.shown]; return !!a && Sheets.draw(c, H, q.shown, dir, 0, x, y, { layers: ls, tint: t, size: o.size });
  }
  function draw(c, h, rules, x, y) {
    var H = Sheets.load('hero'), f = clipOf(h, rules); if (!H || !person(c, H, h, f[0], f[1], x, y, h.look, { weapon: rules.weapon || 'axe', shield: rules.shield, tint: rules.tint || '#5f7d8c' })) standIn(c, h, x, y);
  }
  function standIn(c, h, x, y) {              /* until his sheet is there: a body, a head, the facing */
    c.fillStyle = '#8a6a48'; c.strokeStyle = '#2b1d13'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 6, y - 26, 12, 24, 5); c.fill(); c.stroke();
    c.fillStyle = '#e4c29c'; c.beginPath(); c.arc(x + Math.cos(h.look) * 2, y - 31, 6, 0, 7); c.fill(); c.stroke();
  }
  return { make: make, update: update, draw: draw, person: person, hurt: hurt, blowAt: blowAt, turn: turn, needs: function (rules) { return { clips: ['idle', 'jog', 'run', 'slide', 'block', 'block_walk', 'hit'].concat(CLIP[rules.weapon] || CLIP.axe), layers: ['base', 'cloth', 'top', 'shield', 'helm', rules.weapon || 'axe'], tint: { cloth: rules.tint || '#5f7d8c' } }; } };
})();
if (typeof module !== 'undefined') module.exports = Hero;
