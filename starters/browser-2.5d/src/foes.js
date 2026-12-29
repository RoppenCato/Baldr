/* Foes: everything alive but the hero. A row in RULES.foes (or one from the idea) is a kind; each goes through few states:
     roam -> chase -> warn (the sign that a blow is coming) -> strike -> rest -> chase        and hurt, flee (the shy), dead
   At most two strike at him at once, the others wait round him. Foes.update(F, dt, hero, api, tilt): api says how to collide and takes what
   happens (hitHero, sound). Foes.blow(F, b, tilt) hands out the hero's blow: who was hit. Distances are over the ground, not over the picture (tilt).
   Loads in Node: the whole fight can be played there. */
var Foes = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var World = need('World', './world.js'), Sheets = need('Sheets', './sheets.js'), Hero = need('Hero', './hero.js');
  function make(seed) { return { list: [], R: World.rng(seed || 1), felled: {}, all: 0, rows: [] }; }
  function add(F, row, x, y) {
    var q = { row: row, x: x, y: y, vx: 0, vy: 0, hp: row.hp, face: F.R() * 6.28, look: 0, r: row.r, s: 'roam', at: 0, wait: F.R() * 3, dist: 0, t: F.R() * 9, side: F.R() < 0.5 ? 1 : -1, landed: false }; q.look = q.face; F.list.push(q); return q;
  }
  function away(a, b, tilt) { return Math.hypot(a.x - b.x, (a.y - b.y) / tilt); }
  function to(q, s) { q.s = s; q.at = 0; q.landed = false; }
  function update(F, dt, hero, api, tilt) {
    var busy = 0, i, j, q, L = F.list; for (i = 0; i < L.length; i++) if (L[i].s === 'warn' || L[i].s === 'strike') busy++;
    for (i = L.length - 1; i >= 0; i--) {
      q = L[i]; var K = q.row, d = away(q, hero, tilt), dir = Math.atan2((hero.y - q.y) / tilt, hero.x - q.x), sp = 0, go = q.face, body = 0; q.at += dt; q.t += dt; if (q.flash > 0) q.flash -= dt; if (q.seen > 0) q.seen -= dt; if (q.firm > 0) q.firm -= dt;
      if (q.s === 'dead') { if (q.at > 7) L.splice(i, 1); continue; }
      if (q.s === 'roam') {
        if (!hero.dead && d < K.notice * (q.seen > 0 ? 3 : 1)) { to(q, K.shy ? 'flee' : 'chase'); if (!K.shy) api.sound('warn_' + K.body, q, 0.7); }
        else if (q.goal) { var g = q.goal; go = Math.atan2((g.y - q.y) / tilt, g.x - q.x); sp = K.walk; if (away(q, g, tilt) < 6 || q.at > 9) { q.goal = null; q.wait = 1.5 + F.R() * 4; } }
        else if ((q.wait -= dt) <= 0) { var a = F.R() * 6.283, l = 40 + F.R() * 110, X = q.x + Math.cos(a) * l, Y = q.y + Math.sin(a) * l * tilt; if (api.free(X, Y)) { q.goal = { x: X, y: Y }; q.at = 0; } else q.wait = 0.4; }
      } else if (q.s === 'flee') { go = dir + Math.PI + Math.sin(q.t * 1.7 + q.side) * 0.35; sp = K.run; if (d > K.notice * 2.2 || hero.dead) { to(q, 'roam'); q.wait = 2; } }
      else if (q.s === 'chase') {
        go = dir; if (hero.dead || d > K.notice * 2.4) { to(q, 'roam'); q.goal = null; }
        else if (busy < 2 && d < K.reach * 0.92) { to(q, 'warn'); busy++; q.aim = dir; api.sound('warn_' + K.body, q, 1); }
        else if (busy >= 2 && d < K.reach * 2.1) { go = dir + q.side * 1.5; sp = K.walk; q.eye = dir; }
        else sp = d < K.reach * 0.7 ? 0 : K.run;
      } else if (q.s === 'warn') { q.aim = Hero.turn(q.aim, dir, dt * 5); go = q.aim; if (q.at >= K.warn) { to(q, 'strike'); api.sound(K.body === 'man' ? 'swish' : K.body, q, 0.8); } }
      else if (q.s === 'strike') {
        go = q.aim; if (q.at < 0.16) { sp = K.body === 'man' ? 70 : 190; body = 1; } else if (!q.landed) { q.landed = true; if (d < K.reach + hero.r + 4 && Math.abs(Math.atan2(Math.sin(dir - q.aim), Math.cos(dir - q.aim))) < 0.9) { if (api.hitHero(q, dir) === 'stopped') { q.vx = -Math.cos(q.aim) * 150; q.vy = -Math.sin(q.aim) * 150; to(q, 'hurt'); q.dazed = 0.55; } } }
        if (q.s === 'strike' && q.at > 0.42) to(q, 'rest');
      } else if (q.s === 'rest') { go = dir; if (q.at > K.rest) to(q, 'chase'); else if (d < K.reach * 0.8) { go = dir + Math.PI; sp = K.walk * 0.8; q.eye = dir; } }
      else if (q.s === 'hurt') { if (q.at > (q.dazed || 0.26)) { q.dazed = 0; to(q, K.shy ? 'flee' : 'chase'); q.seen = 8; } }
      var tx = Math.cos(go) * sp, ty = Math.sin(go) * sp, k = Math.min(1, dt * (body ? 40 : q.s === 'hurt' ? 7 : 8)); q.vx += (tx - q.vx) * k; q.vy += (ty - q.vy) * k;
      for (j = 0; j < L.length; j++) if (j !== i && L[j].s !== 'dead') { var o = L[j], dx = q.x - o.x, dy = (q.y - o.y) / tilt, w = Math.hypot(dx, dy), m = q.r + o.r + 6; if (w < m && w > 0.01) { q.vx += dx / w * (m - w) * 40 * dt; q.vy += dy / w * (m - w) * 40 * dt; } }
      var nx = q.x + q.vx * dt, ny = q.y + q.vy * tilt * dt; if (!api.free(nx, ny)) { q.goal = null; q.side = -q.side; }
      var p = api.collide(nx, ny, q.r * 0.7, q.x, q.y), hd = away(p, hero, tilt), hm = q.r + hero.r; if (hd < hm && !hero.dead && hd > 0.01) { p.x = hero.x + (p.x - hero.x) / hd * hm; p.y = hero.y + (p.y - hero.y) / hd * hm; }
      q.dist += Sheets.paced(null, p.x - q.x, p.y - q.y); q.x = p.x; q.y = p.y; q.speed = Math.hypot(q.vx, q.vy);
      if (q.s !== 'hurt') q.face = q.eye != null ? q.eye : sp || q.s !== 'roam' ? go : q.face; q.eye = null; q.look = Hero.turn(q.look, q.face, dt * 9);
    }
  }
  function blow(F, b, tilt) {                 /* everyone in front within reach, the nearest first */
    var out = []; F.list.forEach(function (q) { if (q.s === 'dead') return; var d = away(q, b, tilt) - q.r, a = Math.atan2((q.y - b.y) / tilt, q.x - b.x) - b.face; if (d < b.reach - 6 && (d < 4 || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < b.arc)) out.push({ q: q, d: d }); });
    return out.sort(function (x, y) { return x.d - y.d; }).map(function (o) { return o.q; });
  }
  function hurt(F, q, dmg, from, push) {     /* a blow staggers it, but not again for a second: who only strikes and strikes is struck back */
     q.hp -= dmg; q.flash = 0.1; q.seen = 8; q.vx = Math.cos(from) * push / (q.row.size || 1); q.vy = Math.sin(from) * push / (q.row.size || 1); if (!(q.firm > 0)) { to(q, 'hurt'); q.firm = 1.1; } if (q.hp <= 0) { to(q, 'dead'); q.fell = from; F.felled[q.row.name] = (F.felled[q.row.name] || 0) + 1; F.felled[q.row.body] = (F.felled[q.row.body] || 0) + (q.row.body === q.row.name ? 0 : 1); F.all++; return true; } return false; }
  function aim(F, h, tilt, far) {             /* whom he means: the nearest within reach, one before him rather than one behind; so the keys alone are enough */
    var best = null, bd = 1e9; F.list.forEach(function (q) { if (q.s === 'dead') return; var d = away(q, h, tilt) - q.r, a = Math.atan2((q.y - h.y) / tilt, q.x - h.x) - h.face; if (d > far) return; d += Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 12; if (d < bd) { bd = d; best = q; } });
    return best ? Math.atan2((best.y - h.y) / tilt, best.x - h.x) : null;
  }

  /* who comes, when and where: a row has count, at (near, round, far, a place's name, [x, y] in metres from the middle), after (seconds until the first), again (seconds until more) */
  function begin(F, rows) { F.rows = rows.map(function (r) { return { row: r, wait: r.after || 0, came: false }; }); }
  function come(F, dt, hero, world, metre) {
    F.rows.forEach(function (r) {
      if (r.came && !r.row.again) return; if (r.came) { var n = 0; F.list.forEach(function (q) { if (q.row === r.row && q.s !== 'dead') n++; }); if (n >= r.row.count) { r.wait = r.row.again; return; } }
      r.wait -= dt; if (r.wait > 0) return; r.came = true; r.wait = r.row.again; for (var i = 0; i < r.row.count; i++) { var p = spot(F, r.row, hero, world, metre); if (p) add(F, r.row, p.x, p.y); }
    });
  }
  function spot(F, row, hero, w, metre) {
    var c = Array.isArray(row.at) ? { x: w.w / 2 + row.at[0] * metre, y: w.h / 2 + row.at[1] * metre } : w.places[row.at] || hero, D = { near: [85, 60], round: [300, 330], far: [620, 420] }[row.at] || [10, 70], near = D[0], wide = D[1] + row.count * 4;
    for (var i = 0; i < 40; i++) { var a = F.R() * 6.283, d = near + F.R() * wide, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d * 0.75; if (World.height(w, x, y) > World.BEACH * 0.5 && x > 40 && y > 40 && x < w.w - 40 && y < w.h - 40 && !World.near(w, x, y, 6, function (t) { return t.r > 0; })) return { x: x, y: y }; } return null;
  }

  function clipOf(q) {
    var man = q.row.body === 'man', K = q.row; function part(t) { return function (a) { return Math.max(0, Math.min(a.frames - 1, Math.floor(t * a.frames))); }; }
    if (q.s === 'dead') return ['death', part(q.at / (man ? 1.1 : 0.8))]; if (q.s === 'hurt') return ['hit', part(q.at / (q.dazed || 0.26))];
    if (man && (q.s === 'warn' || q.s === 'strike')) return ['attack1', function (a) { return Sheets.through(a, q.s === 'warn' ? q.at : K.warn + q.at, K.warn + 0.16, K.warn + 0.42); }];
    if (q.s === 'warn') return ['windup', part(q.at / K.warn)]; if (q.s === 'strike') return ['attack', part(q.at / 0.42)];
    if (q.speed > 6) return [q.speed > (K.walk + K.run) / 2 ? 'run' : man ? 'jog' : 'walk', function (a) { return Sheets.byDistance(a, q.dist / (K.size || 1)); }];
    return ['idle', function (a) { return Sheets.byTime(a, q.t); }];
  }
  function draw(c, q, x, y, plain) {          /* plain: for its shadow; else a blow that landed lights it up for a tenth of a second */
    one(c, q, x, y); if (!plain && q.flash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.7 * q.flash / 0.1; one(c, q, x, y); c.restore(); }
  }
  function one(c, q, x, y) {
    var man = q.row.body === 'man', H = Sheets.load(man ? 'hero' : q.row.body), f = clipOf(q); if (!H) return; if (man) { Hero.person(c, H, q, f[0], f[1], x, y, q.look, { weapon: q.row.weapon, shield: q.row.shield, helm: true, tint: q.row.tint, size: q.row.size }); return; }
    var dir = Sheets.dirOf(H.meta, q.look), a = H.meta.anims[f[0]], o = { size: q.row.size, tint: q.row.tint ? { base: q.row.tint } : null };
    if (a && Sheets.draw(c, H, f[0], dir, f[1](a), x, y, o)) q.shown = f[0]; else if (q.shown) Sheets.draw(c, H, q.shown, dir, 0, x, y, o);
  }
  return { make: make, add: add, update: update, blow: blow, hurt: hurt, aim: aim, begin: begin, come: come, draw: draw, away: away };
})();
if (typeof module !== 'undefined') module.exports = Foes;
