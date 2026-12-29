/* Blows: his weapon against them. Blows.strike looks each step of a swing at what stands in front of him within reach, each foe once
   a swing; Blows.shoot sends one off; Blows.fly moves what flies and looks along the whole stretch of a step, so that nothing small
   is ever skipped. Harm is rolled from the seed. A hit is { m, dmg, last, x, y }. Loads in Node. */
var Blows = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Foes = need('Foes', './foes.js'), Stage = need('Stage', './stage.js');
  const LASTS = 0.12;                        /* a swing can still meet somebody this long after the press */
  const roll = (dmg, R) => dmg[0] + Math.floor(R() * (dmg[1] - dmg[0] + 1));

  function strike(hero, list, rules, R) {
    const W = rules.weapons[hero.weapon], out = []; if (W.speed || hero.swing > LASTS || hero.hp <= 0) return out;
    for (const m of list) {
      if (m.hp <= 0 || m.waits || hero.struck.includes(m)) continue;
      const dx = (m.x - hero.x) * hero.face;
      if (dx > -5 && dx < W.reach + m.w / 2 && m.y > hero.y - hero.h - 5 && m.y - m.h < hero.y + 5) { hero.struck.push(m); const dmg = roll(W.dmg, R); out.push({ m: m, dmg: dmg, x: m.x - hero.face * m.w * 0.25, y: Math.max(m.y - m.h * 0.6, hero.y - hero.h), last: Foes.hit(m, dmg, hero.face, W.push, rules) }); }
    }
    return out;
  }

  function shoot(shots, who, W, dir, mine, dmg) { const s = { x: who.x + dir * 10, y: who.y - 12, dir: dir, vy: 0, left: W.range, W: W, mine: mine, dmg: dmg, t: 0, done: false, before: {} }; s.before.x = s.x; s.before.y = s.y; shots.push(s); return s; }

  function fly(shots, dt, list, hero, rules, stage, R) {
    const out = [];
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i], W = s.W, go = Math.min(s.left, W.speed * dt), x0 = s.x; s.before.x = s.x; s.before.y = s.y;
      s.x += s.dir * go; s.left -= go; s.t += dt; if (W.drop) { s.vy += W.drop * dt; s.y += s.vy * dt; }
      const lo = Math.min(x0, s.x) - W.w / 2, hi = Math.max(x0, s.x) + W.w / 2, meets = (b) => b.x + b.w / 2 > lo && b.x - b.w / 2 < hi && s.y > b.y - b.h - W.band && s.y < b.y + W.band;
      if (s.mine) { for (const m of list) if (!s.done && m.hp > 0 && !m.waits && meets(m)) { s.done = true; const dmg = roll(W.dmg, R); out.push({ m: m, dmg: dmg, x: s.x, y: s.y, last: Foes.hit(m, dmg, s.dir, W.push, rules) }); } }
      else if (hero.hp > 0 && hero.grace <= 0 && meets(hero)) { s.done = true; out.push({ hero: true, dmg: s.dmg, x: s.x, y: s.y }); }
      if (!s.done && Stage.solid(stage, s.x, s.y)) { s.done = true; out.push({ wall: true, x: s.x, y: s.y }); }
      if (s.done || s.left <= 0) shots.splice(i, 1);
    }
    return out;
  }
  return { LASTS: LASTS, roll: roll, strike: strike, shoot: shoot, fly: fly };
})();
if (typeof module !== 'undefined') module.exports = Blows;
