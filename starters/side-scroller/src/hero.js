/* Hero: how he moves. No drawing here (src/figure.js) and no foes (src/blows.js): Hero.step(h, dt, input, stage, rules) takes one
   fixed step and says what happened: 'jump', 'land', 'step', 'strike', 'shoot', 'empty', 'round', 'spikes', 'pit', 'drop'.
   The numbers are RULES.hero; his run is h.walk (an idea may change it). He strikes while he runs and in the air: a blow never stops
   him (Robin, 2026-11-04). The height of a jump is exact at any number of steps a second, so the numbers mean what they say. Loads in Node. */
var Hero = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js');

  function make(rules, x, y, over) {
    const h = { x: x, y: y, vx: 0, vy: 0, face: 1, w: rules.hero.w, h: rules.hero.h, walk: rules.hero.walk, ground: true, buffer: 0, coyote: 0, climb: null, noClimb: 0, drop: 0, safe: { x: x, y: y },
      hp: rules.hero.hp, hpMax: rules.hero.hp, grace: 0, hurt: 0, freeze: 0, down: 0,
      weapon: 'sword', cool: 0, swing: 9, blow: 0, struck: [], rounds: 0, roundsMax: 0, back: 0,
      dist: 0, climbed: 0, t: 0, landed: 9, fell: 0, moving: false };
    Object.assign(h, over || {}); h.hpMax = h.hp;
    const W = rules.weapons[h.weapon]; h.rounds = h.roundsMax = W.rounds || 0;
    h.before = {}; keep(h); return h;
  }

  function keep(h) { const b = h.before; b.x = h.x; b.y = h.y; b.dist = h.dist; b.climbed = h.climbed; b.swing = h.swing; b.t = h.t; b.landed = h.landed; b.vy = h.vy; b.vx = h.vx; b.hurt = h.hurt; b.down = h.down; }   /* what the picture blends from (src/game.js) */

  function step(h, dt, input, stage, rules) {
    const H = rules.hero, ev = [], W = rules.weapons[h.weapon];
    keep(h);
    h.buffer = input.pressed('jump') ? H.buffer : Math.max(0, h.buffer - dt);
    if (input.pressed('strike')) h.wish = 0.12; else h.wish = Math.max(0, (h.wish || 0) - dt);       /* a blow asked for a little early is not lost either */
    if (h.freeze > 0) { h.freeze -= dt; return ev; }
    h.t += dt; h.swing += dt; h.landed += dt; h.cool = Math.max(0, h.cool - dt); h.grace = Math.max(0, h.grace - dt); h.hurt = Math.max(0, h.hurt - dt); h.noClimb = Math.max(0, h.noClimb - dt); h.drop = Math.max(0, h.drop - dt);
    const alive = h.hp > 0, held = (a) => alive && input.held(a);
    if (!alive) h.down += dt; else h.hp = Math.min(h.hpMax, h.hp + H.heal * dt);
    if (W.rounds && h.rounds < h.roundsMax && h.swing > W.every) { h.back += dt; if (h.back >= W.back) { h.back = 0; h.rounds++; ev.push('round'); } }

    const ax = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), ay = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
    if (ax) h.face = ax;

    /* the ladder */
    if (!h.climb && ay && h.noClimb <= 0) {
      const l = Stage.ladderAt(stage, h.x, h.y + (ay > 0 ? 1 : -1));
      if (l && (ay < 0 ? h.y > l.y1 + 1 : h.y < l.y2 - 2) && !(ay > 0 && !h.ground)) { h.climb = l; h.vx = h.vy = 0; h.ground = false; if (ay > 0) h.y += 1; }
    }
    if (h.climb) {
      const l = h.climb; h.x += (l.x - h.x) * (1 - Math.exp(-18 * dt)); h.y += ay * H.climb * dt; h.climbed += Math.abs(ay) * H.climb * dt; h.moving = false; h.coyote = H.coyote;
      if (h.y <= l.y1) { h.y = l.y1; h.climb = null; h.ground = true; h.vy = 0; h.noClimb = 0.12; }
      else if (h.y >= l.y2) { h.y = l.y2; h.climb = null; h.ground = true; h.vy = 0; }
      else if (h.buffer > 0) { h.climb = null; h.noClimb = 0.3; h.vx = ax * h.walk; h.vy = ax || ay <= 0 ? -H.jump : 0; h.buffer = 0; h.coyote = 0; ev.push('jump'); }
      else if (!alive) h.climb = null;
      return ev;
    }

    /* along */
    const k = 1 - Math.exp(-H.accel / H.walk * dt);
    if (h.ground || ax) h.vx += (ax * h.walk - h.vx) * k;                                             /* in the air his speed stays unless he steers */
    if (Math.abs(h.vx) < 0.5 && !ax) h.vx = 0;
    const from = h.x; let nx = Stage.along(stage, h.x, h.x + h.vx * dt, h.y, h.w, h.h);
    nx = Math.max(h.w / 2, Math.min(stage.w - h.w / 2, nx));
    if (nx !== h.x + h.vx * dt && Math.sign(h.vx) === Math.sign(nx + h.vx * dt - from)) h.vx *= 0.5;

    /* up: a press kept a moment, and a moment's grace after an edge */
    h.coyote = h.ground ? H.coyote : Math.max(0, h.coyote - dt);
    if (alive && h.buffer > 0 && h.ground && ay > 0) {                                                /* down and jump: through the ledge he stands on */
      const on = Stage.under(stage, h.x, h.y, H.edge); if (on && on.ledge) { h.ground = false; h.drop = 0.18; h.y += 1; h.vy = 40; h.buffer = 0; h.coyote = 0; ev.push('drop'); }
    }
    if (alive && h.buffer > 0 && h.coyote > 0) { h.vy = -H.jump; h.ground = false; h.buffer = 0; h.coyote = 0; ev.push('jump'); }

    /* down */
    let ny = h.y;
    if (h.ground) {                                                                                   /* he follows the ground, up and down its slopes */
      const on = Stage.under(stage, nx, h.y, H.edge, 1 + Math.abs(nx - from) * 1.2);
      if (on) { ny = Stage.yAt(on, nx); h.vy = 0; if (nx > on.x1 + 9 && nx < on.x2 - 9 && !on.slope && !Stage.onSpikes(stage, nx, ny, 40)) { h.safe.x = nx; h.safe.y = ny; } }
      else h.ground = false;
    }
    if (!h.ground) {
      const v = Math.min(H.fall, h.vy + H.gravity * dt); ny = h.y + (h.vy + v) / 2 * dt; h.vy = v; h.fell = v > 0 ? h.fell + (ny - h.y) : 0;
      if (h.vy < 0) { const c = Stage.ceiling(stage, nx, ny, h.w, h.h); if (c !== null && c - ny < 12) { ny = Math.min(h.y, c); h.vy = 0; } }
      else {
        const on = h.drop > 0 ? null : Stage.landing(stage, from, h.y, nx, ny, H.edge);
        if (on) ny = Stage.yAt(on, nx);
        else if (Stage.solid(stage, nx, ny)) ny = Math.floor(ny / Stage.SQUARE) * Stage.SQUARE;       /* his toes caught the edge: up on it */
        if (on || Stage.solid(stage, nx, ny + 0.1)) { h.ground = true; h.vy = 0; h.landed = 0; h.hard = Math.min(1, h.fell / 60); h.fell = 0; ev.push('land'); }
      }
    }
    const went = Math.abs(nx - from); h.moving = h.ground && Math.abs(h.vx) > 6 && went > 0.01;
    if (h.moving) { const a = Math.floor(h.dist / 15); h.dist += went; if (Math.floor(h.dist / 15) !== a) ev.push('step'); }
    h.x = nx; h.y = ny;
    if (h.y > stage.h + 30) ev.push('pit');
    else if (alive && h.grace <= 0 && Stage.onSpikes(stage, h.x, h.y, h.w)) ev.push('spikes');

    /* the blow: pressed or held, as often as the weapon lets him */
    if (alive && (h.wish > 0 || held('strike')) && h.cool <= 0 && h.hurt < 0.75) {
      h.wish = 0; h.cool = W.every;
      if (W.rounds && h.rounds <= 0) { h.cool = 0.25; ev.push('empty'); }
      else { if (W.rounds) { h.rounds--; h.back = 0; } h.swing = 0; h.blow = (h.blow + 1) % 3; h.struck.length = 0; ev.push(W.speed ? 'shoot' : 'strike'); }
    }
    return ev;
  }

  function hurt(h, dmg, fromX, rules) {      /* a bump or a blow: harm, a hop away from it, a second of grace. False when it did not count */
    if (h.grace > 0 || h.hp <= 0) return false;
    h.hp = Math.max(0, h.hp - dmg); h.grace = rules.hero.grace; h.hurt = 0.3;
    if (h.climb && h.hp > 0) return true;    /* on a ladder he keeps his hold: thrown down each time, he never got past an archer at its top */
    h.climb = null; h.noClimb = 0.3;
    h.vx = (h.x >= fromX ? 1 : -1) * rules.hero.knock; h.vy = -rules.hero.hop; h.ground = false; h.coyote = 0; return true;
  }

  function jumpHeight(rules) { return rules.hero.jump * rules.hero.jump / (2 * rules.hero.gravity); }
  function jumpFar(rules, up) {              /* how far a running jump carries that ends `up` units higher (or lower, below 0) */
    const H = rules.hero, r = H.jump * H.jump - 2 * H.gravity * (up || 0); return r < 0 ? 0 : H.walk * (H.jump + Math.sqrt(r)) / H.gravity;
  }
  return { make: make, step: step, keep: keep, hurt: hurt, jumpHeight: jumpHeight, jumpFar: jumpFar };
})();
if (typeof module !== 'undefined') module.exports = Hero;
