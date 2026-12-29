/* What can be stood on, and the maps: landing only from above, edges, walls, slopes, ladders; the reader's words; the same seed the same map. */
module.exports = function (ok) {
  const RULES = require('../src/rules.js'), Stage = require('../src/stage.js'), Level = require('../src/level.js'), Hero = require('../src/hero.js'), Reach = require('../src/reach.js'), H = RULES.hero;
  const none = { held: () => false, pressed: () => false }, keys = (held, press) => ({ held: (a) => (held || []).includes(a), pressed: (a) => (press || []).includes(a) }), dt = 1 / RULES.loop.hz;
  const map = ['            ', '    ====    ', ' @        ! ', '############'], st = Level.read(map, 0).stage, ledge = st.holds.find((h) => h.ledge), floor = st.holds.find((h) => h.floor);
  ok('the small map is read', !!st.start && !!st.out && ledge && floor && ledge.x2 - ledge.x1 === 64, st && st.holds);
  const L = ledge.y1, mid = (ledge.x1 + ledge.x2) / 2;
  ok('feet that come from above land on a ledge', Stage.landing(st, mid, L - 3, mid, L + 3, 4) === ledge); ok('feet that come from below pass through it', Stage.landing(st, mid, L + 3, mid, L - 3, 4) === null && Stage.landing(st, mid, L + 1, mid, L + 5, 4) === null);
  ok('the edge holds feet ' + H.edge + ' over it and no further', Stage.landing(st, ledge.x2 + H.edge - 0.5, L - 1, ledge.x2 + H.edge - 0.5, L + 1, H.edge) === ledge && Stage.landing(st, ledge.x2 + H.edge + 0.5, L - 1, ledge.x2 + H.edge + 0.5, L + 1, H.edge) === null);
  ok('a fall as fast as falls get is never too fast for a ledge', Stage.landing(st, mid, L - 0.5, mid, L + H.fall / RULES.loop.hz, 4) === ledge);

  /* the jump, by the hero's own steps: up through the ledge, down onto it, and dropped off it again */
  const h = Hero.make(RULES, mid, floor.y1); let top = h.y, ev = []; Hero.step(h, dt, keys([], ['jump']), st, RULES); for (let i = 0; i < 200 && !h.ground; i++) { ev = ev.concat(Hero.step(h, dt, none, st, RULES)); top = Math.min(top, h.y); }
  ok('he jumps up through the ledge and stands on it', h.y === L && ev.includes('land'), [h.y, L]); Hero.step(h, dt, keys(['down'], ['jump']), st, RULES); for (let i = 0; i < 200 && !h.ground; i++) Hero.step(h, dt, none, st, RULES); ok('down and jump lets him off it', h.y === floor.y1, h.y);
  const flat = Level.read(['  @       ', '##########'], 0).stage; for (const hz of [60, 120, 240]) { const q = Hero.make(RULES, 60, flat.start.y); let up = q.y; Hero.step(q, 1 / hz, keys([], ['jump']), flat, RULES); for (let i = 0; i < hz && !q.ground; i++) { Hero.step(q, 1 / hz, none, flat, RULES); up = Math.min(up, q.y); } ok('the jump is as high at ' + hz + ' steps a second (' + Hero.jumpHeight(RULES).toFixed(1) + ')', Math.abs(flat.start.y - up - Hero.jumpHeight(RULES)) < 0.1, flat.start.y - up); }
  /* the jump against the rows of FapleGlory, where Robin felt it: 34, 66 and 98 up from the floor, each 32 or 34 from the last */
  for (const [a, b] of [[0, 34], [34, 66], [66, 98]]) ok('the jump reaches from row ' + a + ' to row ' + b, Hero.jumpHeight(RULES) > b - a + 1, Hero.jumpHeight(RULES)); ok('two rows up (64) is not one jump', Hero.jumpHeight(RULES) < 48); for (const [up, gap] of [[0, 48], [32, 32], [-32, 56]]) ok('a running jump that ends ' + up + ' up carries over ' + gap, Hero.jumpFar(RULES, up) + H.edge > gap, Hero.jumpFar(RULES, up));

  /* the two kindnesses: a press a little early, a press a little late */
  const early = Hero.make(RULES, 60, flat.start.y - 6); early.ground = false; early.vy = 60; early.coyote = 0; Hero.step(early, dt, keys([], ['jump']), flat, RULES); let up = false; for (let i = 0; i < 30; i++) up = Hero.step(early, dt, none, flat, RULES).includes('jump') || up; ok('a jump pressed just before he lands is kept', up);
  const late = Hero.make(RULES, 60, flat.start.y - 40); late.ground = true; for (let i = 0; i < 8; i++) Hero.step(late, dt, none, flat, RULES); ok('and one just after an edge still counts', Hero.step(late, dt, keys([], ['jump']), flat, RULES).includes('jump')); for (let i = 0; i < 40; i++) Hero.step(late, dt, none, flat, RULES); ok('but there is no second jump in the air', !Hero.step(late, dt, keys([], ['jump']), flat, RULES).includes('jump'));

  /* walls, a slope, a ladder, spikes, a gap */
  const w = Level.read(['            ##', '     //#######', ' @  #      ^ !', '#########  ###'].slice(0, 1).concat(['      H#######', '      H#######', ' @  //H#######', '##############']), 0); ok('a map with a slope and a ladder is read', !!w.stage, w.faults); const s2 = w.stage, r = Hero.make(RULES, s2.start.x, s2.start.y); let low = 0; for (let i = 0; i < 240; i++) { Hero.step(r, dt, keys(['right']), s2, RULES); if (r.ground) low = Math.max(low, Math.abs(Stage.yAt(Stage.under(s2, r.x, r.y, H.edge, 3) || { y1: 1e9, y2: 1e9 }, r.x) - r.y)); }
  ok('he follows a slope with his feet on it', low < 0.01, low); ok('a wall stops him', r.x < 7 * 16, r.x); r.x = s2.ladders[0].x; for (let i = 0; i < 400; i++) Hero.step(r, dt, keys(['up']), s2, RULES); ok('a ladder takes him to its top, and he stands there', r.y === s2.ladders[0].y1 && r.ground, [r.y, s2.ladders[0].y1]);

  Object.assign(r, { x: s2.ladders[0].x, y: s2.ladders[0].y2 - 1, ground: true, grace: 0 }); for (let i = 0; i < 30; i++) Hero.step(r, dt, keys(['up']), s2, RULES); const hp = r.hp, hit = Hero.hurt(r, 5, r.x + 10, RULES); ok('struck on a ladder he loses health and keeps his hold', hit && !!r.climb && r.hp === hp - 5); r.grace = 0; r.hp = 3; Hero.hurt(r, 5, r.x + 10, RULES); ok('but a last blow throws him off it', !r.climb);

  /* the reader says in words what is wrong */
  const says = (m, k) => Level.read(m, k || 0).faults.join(' | '); ok('no start is said', /start/.test(says(['  !', '###']))); ok('two starts are said', /second start/.test(says(['@@!', '###']))); ok('a mark it does not know is said, with its place', /row 1, column 2/.test(says(['@? !', '####']))); ok('a foe without a row is said', says(['@ 4 !', '#####'], 2).length > 0); ok('an empty map is a sentence, not a crash', says([]).length > 0);
  const far = Reach.says(Level.read(['            ====  !', '                  #', '@                 #', '####              #'], 0).stage, RULES); ok('a way out nobody can reach is said', far.faults.length > 0, far.faults);

  const by = Level.read(['       ', '@  ##  !', '########'].map((r) => r.padEnd(8)), 0).stage, m = Reach.map(by, RULES), foot = m.places.find((p) => p.x1 === 0), run = m.links.filter((l) => l.from === foot && l.how === 'jump');
  ok('beside a wall he stands half himself short of it', Math.abs(foot.r - (foot.x2 - RULES.hero.w / 2)) < 0.01 && foot.l === foot.x1 && run.length > 0 && run.every((l) => l.x <= foot.r), [foot.l, foot.r, run.map((l) => l.x)]);

  /* seeds */
  const same = (a, b) => JSON.stringify(Level.fromSeed(a, 150, 3, 8)) === JSON.stringify(Level.fromSeed(b, 150, 3, 8)); ok('the same seed is the same map', same(7, 7)); ok('another seed is another', !same(7, 8)); let wrong = 0, first = ''; for (let s = 1; s <= 60; s++) { const g = Level.read(Level.fromSeed(s, 150, 3, 8), 3), f = g.faults.concat(Reach.says(g.stage, RULES).faults); if (f.length) { wrong++; first = first || s + ': ' + f[0]; } } ok('sixty maps from seeds can all be walked from start to end', !wrong, wrong + ' cannot, the first ' + first);
  return 'the jump is ' + Hero.jumpHeight(RULES).toFixed(1) + ' high and carries ' + Hero.jumpFar(RULES, 0).toFixed(0);
};
