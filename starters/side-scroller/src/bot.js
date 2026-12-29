/* Bot: plays a level by the same presses a player has. It takes the ways Reach has found (so a level that passes the reader is also
   one that can be played), strikes what stands before it, takes what the goal asks for. Bot.make(play), then bot.step() before each
   Play.step(play, bot.input). In the page: ?bot=1. In Node: tests/play.js. It plays plainly, not well: a level it wins is not a hard one. */
var Bot = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js'), Reach = need('Reach', './reach.js');

  function make(p) {
    const over = { walk: p.hero.walk }, map = Reach.map(p.stage, p.rules, over), held = {}, fresh = {}, b = { map: map, leg: null, done: 0, stuck: 0, lastX: 0, still: 0, skip: new Set(), swingAt: 0 };
    b.input = { held: (a) => !!held[a], pressed: (a) => !!fresh[a] };
    const hold = (a, on) => { if (on && !held[a]) fresh[a] = true; held[a] = !!on; }, tap = (a) => { fresh[a] = true; };
    const towards = (x, near) => { const d = x - p.hero.x; hold('right', d > near); hold('left', d < -near); return Math.abs(d) <= near; };

    function wanted() {                      /* what to go for: { place, x, thing } */
      const G = p.idea.goal, h = p.hero, end = p.stage.out && { place: Reach.placeAt(map, p.stage.out.x, p.stage.out.y), x: p.stage.out.x };
      if (G.kind === 'gather' && p.have < G.count) {
        const from = Reach.placeAt(map, h.x, h.y); let best = null, cost = Infinity;
        for (const t of p.things) if (!t.got && t.kind === 'thing' && !b.skip.has(t)) { const w = Reach.thingWay(map, p.stage, p.rules, over, t), way = w && from && Reach.way(map, from, w.place); if (!way) continue; const c = way.length * 40 + Math.abs(t.x - h.x); if (c < cost) { cost = c; best = Object.assign({ thing: t }, w); } }
        return best || end;
      }
      if (G.kind === 'fell' && p.have < G.count || G.kind === 'last') { const m = p.foes.filter((q) => q.hp > 0 && !q.waits && (!G.what || q.name === G.what)).sort((a, c) => Math.abs(a.x - h.x) - Math.abs(c.x - h.x))[0]; if (m) return { place: Reach.placeAt(map, m.x, m.habit === 'swoop' ? h.y : m.y), x: m.x, foe: m }; }
      return end;
    }

    b.step = function () {
      for (const k in fresh) delete fresh[k];
      const h = p.hero, dt = 1 / p.rules.loop.hz; hold('strike', false); hold('up', false); hold('down', false);
      if (p.state !== 'play') { hold('left', false); hold('right', false); return; }
      const W = p.rules.weapons[h.weapon], reach = W.speed ? Math.min(W.range, 120) : W.reach;
      const near = p.foes.filter((m) => m.hp > 0 && !m.waits && Math.abs(m.x - h.x) < reach + m.w / 2 + 14 && m.y > h.y - h.h - 6 && m.y - m.h < h.y + 6).sort((a, c) => Math.abs(a.x - h.x) - Math.abs(c.x - h.x))[0];
      if (near && !b.leg && h.ground) {      /* stand and strike: turned to it, a step back when it is too close */
        const d = near.x - h.x, dir = Math.sign(d) || 1, firm = (x) => Stage.under(p.stage, x, h.y, 0, 5) && !Stage.onSpikes(p.stage, x, h.y, 12);
        const close = Math.abs(d) < near.w / 2 + 7; hold('right', false); hold('left', false);
        if (h.face !== dir) hold(dir > 0 ? 'right' : 'left', true); else if (close && near.mode !== 'rest' && firm(h.x - dir * 14)) hold(dir > 0 ? 'left' : 'right', h.cool > 0.1); else if (Math.abs(d) > reach + near.w / 2 - 2 && !W.speed && firm(h.x + dir * 8)) hold(dir > 0 ? 'right' : 'left', true);
        if (h.face === dir) hold('strike', true); if (!(b.fight = (b.fight || 0) + dt) || b.fight < 6) return;
      } else b.fight = 0;

      const goal = wanted(); if (!goal || !goal.place) { hold('left', false); hold('right', false); return; }
      if (Math.abs(h.x - b.lastX) + Math.abs(h.y - (b.lastY || 0)) > 3) { b.lastX = h.x; b.lastY = h.y; b.still = 0; } else if ((b.still += dt) > 4) { b.still = 0; b.stuck++; b.leg = null; if (goal.thing) b.skip.add(goal.thing); tap('jump'); }
      if (b.leg) {                           /* on the way over */
        const l = b.leg; b.legT += dt;
        if (l.how === 'up' || l.how === 'down') { if (h.climb || b.legT < 0.5) { hold('left', false); hold('right', false); hold(l.how, true); return; } b.leg = null; return; }
        if (b.legT < 0.02 && l.how === 'drop') { hold('down', true); tap('jump'); return; }
        towards(l.aim, 2); if (h.ground && b.legT > 0.1 && (l.how !== 'walk' || b.legT > 0.6 || Math.abs(h.x - l.aim) < 6)) b.leg = null; if (b.legT > 2.2) b.leg = null; return;
      }
      if (h.climb) { hold('up', true); return; }
      if (!h.ground) return;
      const here = Reach.placeAt(map, h.x, h.y); if (!here) { towards(h.safe.x, 1); return; }
      if (here === goal.place) {
        if (!goal.thing) { if (towards(goal.x, goal.foe ? 16 : 3) && goal.foe) hold('strike', true); return; }
        const run = goal.jump && Math.abs(goal.aim - goal.x) > 14, d = Math.sign(goal.aim - goal.x);
        if (run) { if ((h.x - goal.x) * d > 1) { towards(goal.x - d * 24, 2); b.back = true; return; } if (b.back) { if (towards(Math.max(here.x1 + 2, Math.min(here.x2 - 2, goal.x - d * 24)), 3)) b.back = false; return; } hold('right', d > 0); hold('left', d < 0); if ((goal.x - h.x) * d < 2) { tap('jump'); b.leg = { how: 'jump', aim: goal.aim }; b.legT = 0; } return; }
        if (towards(goal.x, 2) && goal.jump && Math.abs(h.vx) < 20) tap('jump'); return;
      }
      const way = Reach.way(map, here, goal.place); if (!way || !way.length) { if (goal.thing) b.skip.add(goal.thing); else { towards(goal.x, 8); b.lost = (b.lost || 0) + 1; } return; }
      const l = way[0], d = Math.sign(l.aim - l.x);
      if (l.how === 'walk') { b.leg = l; b.legT = 0; return; }
      if (l.how === 'jump' && Math.abs(l.aim - l.x) > 14) {                                            /* a run-up, then off at the mark */
        if ((h.x - l.x) * d > 1.5 && !b.back) b.back = true;
        if (b.back) { if (towards(Math.max(here.x1 + 2, Math.min(here.x2 - 2, l.x - d * 24)), 3)) b.back = false; return; }
        hold('right', d > 0); hold('left', d < 0); if ((l.x - h.x) * d < 1.5) { tap('jump'); b.leg = l; b.legT = 0; } return;
      }
      if (towards(l.x, 1.5) && Math.abs(h.vx) < 25) { if (l.how === 'jump') tap('jump'); b.leg = l; b.legT = 0; if (l.how === 'drop') { hold('down', true); tap('jump'); } }
    };
    return b;
  }

  /* Plays p to its end or for so many seconds; says how it went. */
  function through(p, Play, seconds) { const b = make(p), n = Math.round(seconds * p.rules.loop.hz); let i = 0; for (; i < n && p.state === 'play'; i++) { b.step(); Play.step(p, b.input); } return { state: p.state, seconds: +(i / p.rules.loop.hz).toFixed(1), hp: Math.round(p.hero.hp), x: Math.round(p.hero.x), felled: p.felled, taken: p.taken, falls: p.falls, stuck: b.stuck, lost: b.lost || 0 }; }
  return { make: make, through: through };
})();
if (typeof module !== 'undefined') module.exports = Bot;
