/* A place that paints itself (src/worlds.js says how one is made; the city is the example), and lamps that stay lit. */
module.exports = function (ok) {
  const W = require('../src/worlds.js'), City = require('../src/city.js'), Strips = require('../src/strips.js'), Look = require('../src/look.js'), RULES = require('../src/rules.js'), Idea = require('../src/idea.js'), Level = require('../src/level.js'), Play = require('../src/play.js'), Bot = require('../src/bot.js');
  const M = Object.keys(W.WORLDS.meadow), none = { held: () => false, pressed: () => false };
  for (const w of Object.values(W.WORLDS)) if (w.build) { try { require('../src/' + w.build + '.js'); } catch (e) { ok('src/' + w.build + '.js loads in Node', false, e.message); } }
  for (const [k, w] of Object.entries(W.WORLDS)) {
    ok('the row ' + k + ' has every field a meadow has', M.every((f) => w[f] !== undefined), M.filter((f) => w[f] === undefined)); ok('and each of its four strips has a painter', Strips.knows(w).length === 0, Strips.knows(w));
    if (w.build) ok(k + ' has its file src/' + w.build + '.js, and that paints', !!W.BUILDS[w.build] && typeof W.BUILDS[w.build].paint === 'function');
  }
  ok('a word nobody paints is found', Strips.knows({ far: 'hills', mid: 'nothing', near: 'trees', front: 'grass' }).join() === 'mid'); ok('a city\'s words are the city\'s only', Strips.knows(Object.assign({}, W.WORLDS.meadow, { far: 'skyline' })).join() === 'far');
  for (const h of [9, 18.5, 22.5]) ok('any colour can be asked for at ' + h, /^#[0-9a-f]{6}$/.test(Look.make(Idea.read({ world: { kind: 'town', hour: h } }, RULES)).tone('#b85a41')));

  /* what stands where follows the map, whatever the map is */
  const drawn = ['               !  ', '             H####', '      ##     H####', ' @  * ##   * H####', '##################'];
  const maps = [drawn]; for (let s = 1; s <= 25; s++) maps.push(Level.fromSeed(s, 150, 3, 8));
  maps.forEach((map, n) => {
    const st = Level.read(map, 3).stage, plan = City.plan(st, n + 3), solid = st.holds.filter((h) => h.floor || h.slope), what = n ? 'seed ' + n + ': ' : 'drawn: '; if (!n) ok('the # that stands above both neighbours is a chimney', plan.chimneys.length === 1 && plan.chimneys[0].x2 - plan.chimneys[0].x1 === 32, plan.chimneys);
    ok(what + 'the same map and seed are the same city', JSON.stringify(plan) === JSON.stringify(City.plan(st, n + 3))); ok(what + 'a house stands under all that is ground', solid.every((h) => plan.houses.some((o) => h.x1 >= o.x1 && h.x2 <= o.x2)));
    ok(what + 'the tiles or a chimney lie where his feet are', solid.every((h) => { const x = (h.x1 + h.x2) / 2; return plan.chimneys.some((c) => c.x1 <= x && c.x2 >= x && c.y === h.y1) || Math.abs(City.surface(plan.runs, x, -1) - (h.y1 + h.y2) / 2) < 0.01; })); ok(what + 'one house is the tower at the end', plan.houses.filter((h) => h.tower).length === 1);
    ok(what + 'no house has the tiles of the one before', plan.houses.every((h, i) => !i || h.tile !== plan.houses[i - 1].tile)); ok(what + 'windows sit under the tiles', plan.windows.every((w) => w.y - 11 > City.surface(plan.runs, w.x, 0) + City.DEEP));
  });

  /* a lamp: out until he comes, then it burns for good and is counted once; and what he is told when enough burn */
  const idea = Idea.read({ world: { kind: 'city', hour: 23 }, foes: [], take: { name: 'lamp', stays: true }, goal: { kind: 'gather', count: 1, then: 'Now the tower.' }, level: { map: drawn } }, RULES), p = Play.make(idea, 0, RULES), l = p.things[0];
  ok('the idea says nothing against it', idea.notes.length === 0, idea.notes); ok('it says "Light", not "Gather"', /^Light /.test(idea.goal.say) && idea.goal.then === 'Now the tower.' && idea.take.stays, idea.goal.say); ok('without `stays` a thing is taken as before', Idea.read({ take: { name: 'lamp' }, goal: { kind: 'gather' } }, RULES).take.stays === false);
  ok('two lamps hang, both out', p.things.length === 2 && p.things.every((t) => !t.got) && !Play.open(p)); p.hero.x = l.x; p.hero.y = l.y + 6; const ev = Play.step(p, none); ok('the one he reaches is lit', l.got && p.have === 1 && ev.some((e) => e.type === 'take')); ok('and knows since when', l.at > 0 && l.at <= p.t, [l.at, p.t]); for (let i = 0; i < 60; i++) Play.step(p, none); ok('it stays and is counted once', p.things.includes(l) && p.have === 1); ok('one was asked for: the way is open', Play.open(p));
  const q = Play.make(idea, 0, RULES); Bot.through(q, Play, 60); ok('the bot lights it and climbs to the tower', q.state === 'won' && q.have >= 1, [q.state, q.have]);
  return Object.values(W.WORLDS).filter((w) => w.build).length + ' place(s) with a file of its own';
};
