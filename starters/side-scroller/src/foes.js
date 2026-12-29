/* Foes: what meets him. One habit a body, and each gives a warning before it harms, so that a bump is his own fault:
     hop      a blob that hops along and turns at an edge          scurry   short runs and pauses, then another way
     charge   sees him on its own ground, scrapes, rushes, rests    swoop    hangs in the air, dives at where he stood, climbs again
     fight    a man: walks up to him, raises his weapon, strikes
   Foes.step takes one fixed step for all and gives events: touch, warn, blow, back, hop. No drawing (src/beasts.js, src/figure.js). Loads in Node. */
var Foes = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js');
  const between = (a, R) => a[0] + R() * (a[1] - a[0]);

  function make(row, i, spot, rules, stage, R) {   /* row: one of the idea's foes; spot: where it lives */
    const B = rules.bodies[row.body], s = row.size;
    const m = { kind: i, name: row.name, body: row.body, like: row.like, habit: B.habit, B: B, row: row, x: spot.x, y: spot.y, vx: 0, vy: 0, dir: R() < 0.5 ? -1 : 1, w: B.w * s, h: B.h * s, size: s, hp: row.hp, hpMax: row.hp,
      mode: 'walk', clock: 0.3 + R(), t: R() * 5, dist: 0, push: 0, hurt: 0, freeze: 0, dead: 0, gone: false, back: row.after || 0, born: 0, ground: true, swing: 9, seed: R(), before: {} };
    if (m.habit === 'swoop') { const on = Stage.landing(stage, m.x, m.y - 1, m.x, stage.h, 0); m.hangs = on && m.y > Stage.yAt(on, m.x) - 20 ? Stage.yAt(on, m.x) - B.up : m.y; m.y = m.hangs; }
    m.home = { x: m.x, y: m.y }; m.waits = m.back > 0; keep(m); return m;
  }

  /* The marks on the map first; a kind the map has no mark for is laid out along the way: `round` from the start on, `far` in the last third. */
  function settle(idea, stage, rules, R) {
    const list = [], floors = stage.holds.filter((h) => h.floor && h.x2 - h.x1 > 60);
    idea.foes.forEach((row, i) => {
      const spots = stage.marks.filter((m) => m.kind === i).map((m) => ({ x: m.x, y: m.y }));
      if (!spots.length) for (let k = 0; k < row.count && floors.length; k++) {
        const from = row.at === 'far' ? 0.68 : 0.14, want = stage.w * (from + (0.96 - from) * (k + 0.5) / row.count), near = floors.slice().sort((a, b) => off(a, want) - off(b, want))[0];
        const x = Math.max(near.x1 + 20, Math.min(near.x2 - 20, want + (R() - 0.5) * 40)); if (Math.abs(x - stage.start.x) > 90) spots.push({ x: x, y: near.y1 });
      }
      spots.forEach((s) => list.push(make(row, i, s, rules, stage, R)));
    });
    return list;
  }
  const off = (h, x) => (x < h.x1 ? h.x1 - x : x > h.x2 ? x - h.x2 : 0);
  function keep(m) { const b = m.before; b.x = m.x; b.y = m.y; b.dist = m.dist; b.t = m.t; b.swing = m.swing; b.dead = m.dead; b.clock = m.clock; }

  function step(list, dt, rules, stage, hero, R) {
    const ev = [];
    for (const m of list) {
      keep(m); if (m.freeze > 0) { m.freeze -= dt; continue; }
      if (m.waits) { m.back -= dt; if (m.back <= 0) { m.waits = false; m.born = 0; ev.push({ type: 'back', m: m }); } continue; }
      m.t += dt; m.born += dt; m.hurt = Math.max(0, m.hurt - dt); m.swing += dt;
      if (m.hp <= 0) {                       /* he falls, lies, is gone; some come back */
        m.dead += dt; m.vy += rules.hero.gravity * dt; let ny = m.y + m.vy * dt; const on = m.vy > 0 && Stage.landing(stage, m.x, m.y, m.x + m.vx * dt, ny, 0);
        if (on) { ny = Stage.yAt(on, m.x); m.vy = m.vy > 120 ? -m.vy * 0.25 : 0; m.vx *= 0.4; } m.x += m.vx * dt; m.y = ny;
        if (m.dead > 1.4 && !m.gone) { m.gone = true; m.back = m.row.again; }
        if (m.gone && m.row.again) { m.back -= dt; if (m.back <= 0 && (!hero || Math.abs(hero.x - m.home.x) > 60)) { Object.assign(m, { x: m.home.x, y: m.home.y, vx: 0, vy: 0, hp: m.hpMax, dead: 0, gone: false, born: 0, mode: 'walk', clock: 0.5, push: 0, ground: true }); keep(m); ev.push({ type: 'back', m: m }); } }
        continue;
      }
      if (m.push) { const nx = m.x + m.push * dt; if (m.habit === 'swoop' || Stage.under(stage, nx, m.y, 0, 3)) m.x = nx; m.push *= Math.exp(-9 * dt); if (Math.abs(m.push) < 4) m.push = 0; }
      const sees = hero && hero.hp > 0 && m.row.see > 0 && Math.abs(hero.x - m.x) < m.row.see && (m.habit === 'swoop' ? hero.y > m.y - 20 : Math.abs(hero.y - m.y) < 30);
      HABITS[m.habit](m, dt, { rules: rules, stage: stage, hero: hero, sees: sees, R: R, ev: ev });
      if (m.habit !== 'fight' && hero && hero.hp > 0 && hero.grace <= 0 && m.born > 0.4 && m.hurt <= 0 && Math.abs(hero.x - m.x) < (hero.w + m.w * 0.8) / 2 && hero.y > m.y - m.h * 0.9 && hero.y - hero.h < m.y) ev.push({ type: 'touch', m: m, dmg: m.row.blow });
    }
    return ev;
  }

  function go(m, speed, dt, c) {             /* along what it stands on; false at its edge or a wall */
    const nx = m.x + m.dir * speed * dt, side = nx + m.dir * m.w * 0.4, on = Stage.under(c.stage, side, m.y, 0, 2 + m.w * 0.5);
    if (!on || Stage.solid(c.stage, side, m.y - 8) || Stage.onSpikes(c.stage, side, m.y, 2)) return false;
    const here = Stage.under(c.stage, nx, m.y, 0, 4); m.dist += Math.abs(nx - m.x); m.x = nx; if (here) m.y = Stage.yAt(here, nx); return true;
  }
  const HABITS = {
    hop: function (m, dt, c) {
      if (m.mode === 'air') { m.vy += c.rules.hero.gravity * 0.7 * dt; const ny = m.y + m.vy * dt; go2(m, m.row.run * 2.1, dt, c); const on = m.vy > 0 && Stage.landing(c.stage, m.x, m.y, m.x, ny, 4); m.y = on ? Stage.yAt(on, m.x) : ny; if (on) { m.mode = 'walk'; m.vy = 0; m.clock = 0.35 + c.R() * 0.5; m.swing = 0; } return; }
      m.clock -= dt; if (m.clock <= 0) { const on = Stage.under(c.stage, m.x, m.y, 2, 3), ahead = m.x + m.dir * 24; if (!on || ahead > on.x2 - 3 || ahead < on.x1 + 3) m.dir = -m.dir; m.mode = 'air'; m.vy = -118; m.swing = 0; c.ev.push({ type: 'hop', m: m }); }
    },
    scurry: function (m, dt, c) {
      m.clock -= dt; if (m.clock <= 0) { if (m.mode === 'walk') { m.mode = 'pause'; m.clock = between(m.B.wait, c.R); } else { m.mode = 'walk'; m.clock = between(m.B.dash, c.R); if (c.R() < 0.5) m.dir = -m.dir; } }
      if (m.mode === 'walk' && !go(m, m.row.run, dt, c)) m.dir = -m.dir;
    },
    charge: function (m, dt, c) {
      m.clock -= dt;
      if (m.mode === 'warn') { if (m.clock <= 0) { m.mode = 'rush'; m.clock = 1.1; c.ev.push({ type: 'rush', m: m }); } }
      else if (m.mode === 'rush') { if (!go(m, m.B.rush * (m.row.run / m.B.run > 1 ? Math.min(1.5, m.row.run / m.B.run) : 1), dt, c) || m.clock <= 0) { m.mode = 'rest'; m.clock = m.B.rest; } }
      else if (m.mode === 'rest') { if (m.clock <= 0) { m.mode = 'walk'; m.clock = 1; } }
      else if (c.sees && m.born > 0.6) { m.dir = Math.sign(c.hero.x - m.x) || 1; m.mode = 'warn'; m.clock = m.B.warn; c.ev.push({ type: 'warn', m: m }); }
      else { if (m.clock <= 0) { m.clock = 1 + c.R() * 2.5; m.mode = m.mode === 'walk' ? 'pause' : 'walk'; if (c.R() < 0.4) m.dir = -m.dir; } if (m.mode === 'walk' && !go(m, m.row.run, dt, c)) m.dir = -m.dir; }
    },
    swoop: function (m, dt, c) {
      m.clock -= dt; const near = (x, y, k) => { m.x += (x - m.x) * (1 - Math.exp(-k * dt)); m.y += (y - m.y) * (1 - Math.exp(-k * dt)); };
      if (m.mode === 'warn') { m.dir = Math.sign(c.hero.x - m.x) || m.dir; m.y -= 14 * dt; if (m.clock <= 0) { const dx = c.hero.x - m.x, dy = c.hero.y - 9 - m.y, n = Math.hypot(dx, dy) || 1; m.vx = dx / n * m.B.rush; m.vy = dy / n * m.B.rush; m.mode = 'rush'; m.clock = Math.min(1.1, n / m.B.rush + 0.25); c.ev.push({ type: 'rush', m: m }); } }
      else if (m.mode === 'rush') { m.x += m.vx * dt; m.y += m.vy * dt; if (m.clock <= 0 || Stage.solid(c.stage, m.x, m.y + 3)) { m.mode = 'rest'; m.clock = m.B.rest; } }
      else if (m.mode === 'rest') { m.dir = Math.sign(m.home.x - m.x) || 1; near(m.home.x, m.home.y, 2.2); if (m.clock <= 0) { m.mode = 'walk'; m.clock = 0.5; } }
      else { const x = m.home.x + Math.sin(m.t * m.row.run / 30) * 26; m.dir = Math.cos(m.t * m.row.run / 30) > 0 ? 1 : -1; near(x, m.home.y + Math.sin(m.t * 2.3) * 4, 5); if (c.sees && m.clock <= 0) { m.mode = 'warn'; m.clock = m.B.warn; c.ev.push({ type: 'warn', m: m }); } }
    },
    fight: function (m, dt, c) {
      const W = c.rules.weapons[m.row.weapon], far = !!W.speed, reach = far ? 110 : W.reach + 2, dx = c.hero ? c.hero.x - m.x : 999; m.clock -= dt;
      if (m.mode === 'warn') { if (m.clock <= 0) { m.mode = 'rest'; m.clock = m.B.rest; m.swing = 0; c.ev.push({ type: 'blow', m: m, far: far, reach: reach }); } }
      else if (m.mode === 'rest') { if (m.clock <= 0) { m.mode = 'walk'; m.clock = 1; } }
      else if (c.sees) { m.dir = Math.sign(dx) || m.dir; if (Math.abs(dx) < reach - 3 && m.born > 0.6) { m.mode = 'warn'; m.clock = m.B.warn; c.ev.push({ type: 'warn', m: m }); } else { m.mode = 'walk'; m.moving = go(m, m.row.run, dt, c); return; } }
      else { if (m.clock <= 0) { m.clock = 1.2 + c.R() * 2.5; m.mode = m.mode === 'walk' ? 'pause' : 'walk'; if (c.R() < 0.5) m.dir = -m.dir; } if (m.mode === 'walk') { if (!go(m, m.row.run * 0.5, dt, c)) m.dir = -m.dir; m.moving = true; return; } }
      m.moving = false;
    }
  };
  function go2(m, speed, dt, c) { const nx = m.x + m.dir * speed * dt, on = Stage.landing(c.stage, nx, m.y - 26, nx, m.y + 40, 0); if (on && !Stage.solid(c.stage, nx + m.dir * 6, m.y - 6)) { m.dist += Math.abs(nx - m.x); m.x = nx; } }

  function hit(m, dmg, dir, push, rules) {   /* harm, a push, a short stop. True when it was the last blow */
    if (m.hp <= 0 || m.waits) return false;
    m.hp = Math.max(0, m.hp - dmg); m.hurt = 0.16; m.freeze = rules.hero.pause; m.push = dir * push / Math.max(0.7, m.size * m.size);
    if (m.habit === 'charge' && m.mode === 'walk') m.clock = Math.min(m.clock, 0.1);
    if (m.hp > 0) return false;
    m.dead = 0.0001; m.vx = dir * push * 0.9; m.vy = -130; m.push = 0; return true;
  }
  const alive = (list) => list.filter((m) => m.hp > 0 && !m.waits).length;
  return { make: make, settle: settle, step: step, hit: hit, alive: alive };
})();
if (typeof module !== 'undefined') module.exports = Foes;
