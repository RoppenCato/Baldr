/* Play: one go at one level, and all its rules in one place: Play.make(idea, n, RULES), then Play.step(p, input) once for each fixed
   step. It knows nothing of pictures or sounds: it gives events, and src/game.js shows and sounds them. So a bot plays it in Node
   (tests/play.js). p.state: 'play', then 'won' or 'lost'. Same idea, same seed, same presses: the same game to the last step. */
var Play = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js'), Level = need('Level', './level.js'), Hero = need('Hero', './hero.js'), Foes = need('Foes', './foes.js'), Blows = need('Blows', './blows.js'), Reach = need('Reach', './reach.js');

  function make(idea, n, rules) {
    const stage = Level.read(idea.levels[n].map, idea.foes.length).stage, R = Stage.rng(idea.world.seed * 31 + n * 7 + 1), h = idea.hero;
    const hero = Hero.make(rules, stage.start.x, stage.start.y, { hp: h.hp, walk: h.walk, weapon: h.weapon });
    return { idea: idea, n: n, last: n === idea.levels.length - 1, rules: rules, stage: stage, R: R, hero: hero, foes: Foes.settle(idea, stage, rules, R), shots: [], things: stage.things.map((t) => ({ kind: t.kind, x: t.x, y: t.y, got: false, at: 0 })), t: 0, have: 0, felled: 0, taken: 0, state: 'play', over: 0, falls: 0, blows: 0 };
  }

  function left(p) { return p.idea.goal.seconds ? Math.max(0, p.idea.goal.seconds - p.t) : null; }
  function open(p) { return p.idea.goal.kind === 'reach' || p.have >= p.idea.goal.count; }           /* may he leave by the way out? */

  function step(p, input) {
    const dt = 1 / p.rules.loop.hz, rules = p.rules, hero = p.hero, G = p.idea.goal, out = [], say = (type, o) => out.push(Object.assign({ type: type }, o));
    if (p.state !== 'play') p.over += dt; else p.t += dt;
    const quiet = p.state === 'won' ? { held: () => false, pressed: () => false } : input;
    for (const e of Hero.step(hero, dt, quiet, p.stage, rules)) {
      if (e === 'pit') { p.falls++; if (p.state === 'play') hero.hp = Math.max(0, hero.hp - rules.hero.pit); say('pit', { dmg: rules.hero.pit }); hero.x = hero.safe.x; hero.y = hero.safe.y; hero.vx = hero.vy = 0; hero.ground = true; hero.grace = rules.hero.grace; hero.hurt = 0.3; Hero.keep(hero); if (hero.hp <= 0) lose(p, say); }
      else if (e === 'spikes') harm(p, rules.spikes.blow, hero.x - hero.face, say, 'spikes');
      else if (e === 'shoot') { Blows.shoot(p.shots, hero, rules.weapons[hero.weapon], hero.face, true); say('shoot'); }
      else say(e);
    }
    const struck = Blows.strike(hero, p.foes, rules, p.R); if (struck.length) hero.freeze = rules.hero.pause; struck.forEach((h) => hit(p, h, say));
    for (const e of Foes.step(p.foes, dt, rules, p.stage, hero, p.R)) {
      if (e.type === 'touch') harm(p, e.dmg, e.m.x, say, e.m.name);
      else if (e.type === 'blow') { say('swing', { m: e.m }); const W = rules.weapons[e.m.row.weapon]; if (e.far) Blows.shoot(p.shots, e.m, W, e.m.dir, false, e.m.row.blow); else if ((hero.x - e.m.x) * e.m.dir > -4 && Math.abs(hero.x - e.m.x) < e.reach + 5 && hero.y > e.m.y - 26 && hero.y - hero.h < e.m.y + 4) harm(p, e.m.row.blow, e.m.x, say, e.m.name); }
      else say(e.type, { m: e.m });
    }
    for (const h of Blows.fly(p.shots, dt, p.foes, hero, rules, p.stage, p.R)) { if (h.hero) harm(p, h.dmg, h.x - 1, say, 'a shot'); else if (h.wall) say('wall', { x: h.x, y: h.y }); else hit(p, h, say); }
    if (hero.hp > 0) for (const t of p.things) if (!t.got && Reach.takes(hero, t)) {
      if (t.kind === 'heart' && hero.hp >= hero.hpMax) continue;                                      /* a heart is left for when he needs it */
      t.got = true; t.at = p.t; if (t.kind === 'heart') hero.hp = Math.min(hero.hpMax, hero.hp + rules.things.heart); else { p.taken++; if (G.kind === 'gather') p.have++; } say('take', { t: t });
      if (G.kind === 'gather' && p.have === G.count) say('open');
    }
    if (p.state === 'play') {
      const o = p.stage.out, there = o ? Math.abs(hero.x - o.x) < 11 && Math.abs(hero.y - o.y) < 14 : G.kind !== 'reach' || hero.x > p.stage.w - 24;   /* without a way out the far end counts, or the deed alone */
      if (G.kind === 'last' ? left(p) <= 0 : open(p) && there) { p.state = 'won'; say('won'); }
      else if (G.kind !== 'last' && G.seconds && left(p) <= 0) { hero.hp = 0; lose(p, say); }
    }
    return out;
  }
  function hit(p, h, say) {
    p.blows++; say('hit', { m: h.m, dmg: h.dmg, x: h.x, y: h.y, last: h.last }); if (!h.last) return;
    p.felled++; if (p.idea.goal.kind === 'fell' && (!p.idea.goal.what || h.m.name === p.idea.goal.what)) { p.have++; if (p.have === p.idea.goal.count) say('open'); }
  }
  function harm(p, dmg, fromX, say, by) { if (p.state !== 'play' || !Hero.hurt(p.hero, dmg, fromX, p.rules)) return; say('hurt', { dmg: dmg, by: by }); if (p.hero.hp <= 0) lose(p, say); }
  function lose(p, say) { if (p.state === 'play') { p.state = 'lost'; say('lost'); } }
  return { make: make, step: step, left: left, open: open };
})();
if (typeof module !== 'undefined') module.exports = Play;
