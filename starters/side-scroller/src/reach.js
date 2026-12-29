/* Reach: can he get there? Every stretch of ground is a place; from each one the hero himself (Hero.step, the real jump, the real
   walls) is let run, jump, drop and climb to the others near by, and what he managed, also 3 units too early and a fifth too slow, is a link. So a level is checked with what
   he can do, not with a number somebody typed (FapleGlory: the ledges lay 14 units too high and the test was green).
   Reach.map(stage, rules) gives { places, links }; Reach.way(map, from, to) the links to take; Reach.says(...) the answer in words.
   src/bot.js walks the same links. Loads in Node; a level of 150 squares takes about a tenth of a second. */
var Reach = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js'), Hero = need('Hero', './hero.js');

  function places(stage, w) {                /* the holds, cut where spikes stand on them; l and r: how far out the middle of him can stand, half of him short of a wall */
    const out = [], wall = (x, y) => Stage.solid(stage, x, y - 8) || Stage.solid(stage, x, y - 15);
    for (const h of stage.holds) {
      let parts = [[h.x1, h.x2]];
      for (const s of stage.spikes) if (s.y >= Math.min(h.y1, h.y2) - 1 && s.y <= Math.max(h.y1, h.y2) + 1) parts = parts.flatMap(([a, b]) => (s.x2 <= a || s.x1 >= b ? [[a, b]] : [[a, s.x1 - 4], [s.x2 + 4, b]].filter(([p, q]) => q - p > 2)));
      for (const [a, b] of parts) { const y1 = Stage.yAt(h, a), y2 = Stage.yAt(h, b); out.push({ x1: a, x2: b, y1: y1, y2: y2, l: a + (wall(a - 1, y1) ? w / 2 : 0), r: b - (wall(b + 1, y2) ? w / 2 : 0), hold: h, id: out.length }); }
    }
    return out;
  }
  function placeAt(map, x, y) { let best = null, gap = 9; for (const p of map.places) if (x >= p.x1 - 5 && x <= p.x2 + 5) { const d = Math.abs(Stage.yAt(p, x) - y) + (x < p.x1 || x > p.x2 ? 1 : 0); if (d < gap) { gap = d; best = p; } } return best; }

  /* One try: he stands at x on a, has run up when there is room, does `how` and steers for `aim`. The place he comes down on, or null. */
  function attempt(stage, map, rules, over, a, x, how, aim, speed) {
    const DT = 1 / rules.loop.hz, h = Hero.make(rules, x, Stage.yAt(a, x), over), d = Math.sign(aim - x); let n = 0;
    const room = d > 0 ? x - a.x1 : a.x2 - x; if (how === 'jump' && d && room > 14 && Math.abs(aim - x) > 14) h.vx = d * h.walk * (speed || 1);
    const inp = { held: (k) => (k === 'right' && aim - h.x > 2) || (k === 'left' && h.x - aim > 2) || (k === 'down' && how === 'drop' && n === 0), pressed: (k) => k === 'jump' && n === 0 && how !== 'walk' };
    for (; n < 260; n++) {
      const ev = Hero.step(h, DT, inp, stage, rules);
      if (ev.includes('pit') || ev.includes('spikes')) return null;
      if (h.ground && (n > 4 || how === 'walk') && (ev.includes('land') || how === 'walk' && !inside(a, h.x))) { const p = placeAt(map, h.x, h.y); if (p && p !== a) return p; if (ev.includes('land')) return p; }
    }
    return null;
  }
  const inside = (p, x) => x >= p.x1 && x <= p.x2;

  function map(stage, rules, over) {
    const m = { places: places(stage, rules.hero.w), links: [] }, up = Hero.jumpHeight(rules), far = Hero.jumpFar(rules, 0), seen = {};
    const link = (a, b, l) => { const k = a.id + '>' + b.id; if (a === b) return; if (seen[k] && seen[k].cost <= l.cost) return; const q = Object.assign({ from: a, to: b }, l); if (seen[k]) m.links[m.links.indexOf(seen[k])] = q; else m.links.push(q); seen[k] = q; };
    for (const a of m.places) for (const b of m.places) {
      if (a === b) continue;
      const gap = Math.max(b.x1 - a.x2, a.x1 - b.x2), top = Math.min(b.y1, b.y2) - Math.min(a.y1, a.y2);
      if (gap > far * 2 || top < -up - 22) continue;
      const d = b.x1 > a.x2 - 1 ? 1 : b.x2 < a.x1 + 1 ? -1 : 0;
      if (d && gap < 1 && Math.abs(Stage.yAt(a, d > 0 ? a.x2 : a.x1) - Stage.yAt(b, d > 0 ? b.x1 : b.x2)) < 1.5) { link(a, b, { how: 'walk', x: d > 0 ? a.x2 : a.x1, aim: d > 0 ? b.x1 + 4 : b.x2 - 4, cost: 1 }); continue; }
      const lo = Math.max(a.x1 + 1, b.x1 + 4), hi = Math.min(a.x2 - 1, b.x2 - 4), tries = [], clampA = (x) => Math.max(a.l + 0.5, Math.min(a.r - 0.5, x)), into = (x) => Math.max(b.x1 + 3, Math.min(b.x2 - 3, x));
      if (lo <= hi) { const mid = (lo + hi) / 2; tries.push([mid, 'jump', mid], [lo, 'jump', lo], [hi, 'jump', hi]); if (a.hold.ledge) tries.push([mid, 'drop', mid]); }
      for (const s of d ? [d] : [1, -1]) {
        const edge = s > 0 ? a.r : a.l, near = s > 0 ? b.x1 : b.x2, aim = into(near + s * 12);
        tries.push([clampA(edge - s * 1), 'jump', aim], [clampA(edge - s * 8), 'jump', aim], [clampA(near - s * 10), 'jump', aim], [clampA(near - s * 24), 'jump', aim], [clampA(near - s * 40), 'jump', aim]);
        if (top > 2) tries.push([clampA(edge - s * 2), 'walk', aim]);
      }
      for (const [x, how, aim] of tries) if (!seen[a.id + '>' + b.id] && inside(a, x)) { const back = x - Math.sign(aim - x) * 3, got = attempt(stage, m, rules, over, a, x, how, aim); if (got === b && (how !== 'jump' || !inside(a, back) || attempt(stage, m, rules, over, a, back, how, aim, 0.8) === b)) link(a, b, { how: how, x: x, aim: aim, cost: 2 + Math.abs(aim - x) / 60 }); }
    }
    for (const l of stage.ladders) { const foot = placeAt(m, l.x, l.y2), head = placeAt(m, l.x, l.y1); if (foot && head && foot !== head) { link(foot, head, { how: 'up', x: l.x, aim: l.y1, cost: 3 }); link(head, foot, { how: 'down', x: l.x, aim: l.y2, cost: 3 }); } }
    return m;
  }

  function way(m, from, to) {                /* the cheapest row of links, or null */
    const cost = { [from.id]: 0 }, by = {}, open = [from], done = {};
    while (open.length) {
      open.sort((a, b) => cost[a.id] - cost[b.id]); const a = open.shift(); if (done[a.id]) continue; done[a.id] = 1;
      if (a === to) { const out = []; for (let p = to; by[p.id]; p = by[p.id].from) out.unshift(by[p.id]); return out; }
      for (const l of m.links) if (l.from === a) { const c = cost[a.id] + l.cost + Math.abs(a.x2 - a.x1) / 400; if (cost[l.to.id] === undefined || c < cost[l.to.id]) { cost[l.to.id] = c; by[l.to.id] = l; open.push(l.to); } }
    }
    return null;
  }
  function all(m, from) { const got = new Set([from]), q = [from]; while (q.length) { const a = q.pop(); for (const l of m.links) if (l.from === a && !got.has(l.to)) { got.add(l.to); q.push(l.to); } } return got; }

  /* How he takes a thing: { place, x, aim, jump }: from x on that place, on foot, by a jump straight up, or by a running jump over a gap. */
  function thingWay(m, stage, rules, over, t) {
    const can = Hero.jumpHeight(rules) + rules.hero.h, near = m.places.map((p) => { const x = Math.max(p.l + 1, Math.min(p.r - 1, t.x)), up = Stage.yAt(p, x) - t.y, off = Math.abs(t.x - x); return { p: p, x: x, up: up, off: off }; }).filter((q) => q.up > -4 && q.up < can + 6 && q.off < 60).sort((a, b) => a.off * 2 + a.up - b.off * 2 - b.up);
    for (const q of near) {
      if (q.off < 9 && q.up < rules.hero.h) return { place: q.p, x: q.x, aim: q.x, jump: false };
      if (q.off < 9 && touched(stage, rules, over, q.p, q.x, q.x, t)) return { place: q.p, x: q.x, aim: q.x, jump: true };
      const d = Math.sign(t.x - q.x) || 1; for (const back of [1, 10, 22]) { const x = q.x - d * back; if (x > q.p.x1 && x < q.p.x2 && touched(stage, rules, over, q.p, x, t.x + d * 40, t)) return { place: q.p, x: x, aim: t.x + d * 40, jump: true }; }
    }
    return null;
  }
  function touched(stage, rules, over, p, x, aim, t) {
    const DT = 1 / rules.loop.hz, h = Hero.make(rules, x, Stage.yAt(p, x), over), d = Math.sign(aim - x); let n = 0; if (Math.abs(aim - x) > 14) h.vx = d * h.walk;
    const inp = { held: (k) => (k === 'right' && aim - h.x > 2) || (k === 'left' && h.x - aim > 2), pressed: (k) => k === 'jump' && n === 0 };
    for (; n < 160; n++) { Hero.step(h, DT, inp, stage, rules); if (takes(h, t)) return true; if (h.ground && n > 4) return false; }
    return false;
  }
  function takes(h, t) { return Math.abs(h.x - t.x) < h.w / 2 + 7 && t.y > h.y - h.h - 6 && t.y < h.y + 6; }   /* the hero's hands on a thing: also src/play.js */

  function says(stage, rules, over) {        /* what is wrong with the ways of this level, in words; empty when all can be got to */
    const out = [], m = map(stage, rules, over), S = Stage.SQUARE, from = placeAt(m, stage.start.x, stage.start.y), col = (x) => Math.floor(x / S) + 1, rowOf = (y) => Math.round(y / S) - stage.pad;
    if (!from) return { faults: ['he does not stand on anything at the start (@)'], map: m, way: null };
    const got = all(m, from), end = stage.out && placeAt(m, stage.out.x, stage.out.y); let path = null;
    if (stage.out && !end) out.push('the way out (!) stands on nothing');
    if (end) {
      path = way(m, from, end);
      if (!path) {
        const last = [...got].sort((a, b) => b.x2 - a.x2)[0], next = m.places.filter((p) => !got.has(p) && p.x1 > last.x2 - S).sort((a, b) => a.x1 - b.x1)[0];
        out.push('nobody can get to the way out (!): from the start he comes as far as column ' + col(last.x2 - 1) + (next ? '; the next ground begins at column ' + col(next.x1 + 1) + ', ' + Math.max(0, Math.round((next.x1 - last.x2) / S)) + ' squares off and ' + (next.y1 < last.y2 ? Math.round((last.y2 - next.y1) / S) + ' up' : Math.round((next.y1 - last.y2) / S) + ' down') : '') + ' (a jump goes 3 squares over level ground and 2 up)');
      }
    }
    stage.things.forEach((t) => { const q = thingWay(m, stage, rules, over, t); if (!q || !got.has(q.place)) out.push('row ' + rowOf(t.y + 6) + ', column ' + col(t.x) + ': nobody can get to this ' + (t.kind === 'heart' ? 'heart (+)' : 'thing (*)')); });
    return { faults: out, map: m, way: path };
  }
  return { map: map, way: way, all: all, placeAt: placeAt, thingWay: thingWay, takes: takes, says: says };
})();
if (typeof module !== 'undefined') module.exports = Reach;
