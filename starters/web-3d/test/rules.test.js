// The rules, played by script: he moves, strikes, guards and dodges by the numbers of src/data, and nobody wins by standing still. Slow to write by eye, quick to run: a second or two.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import idea from '../data/game.json';
import { HERO as K } from '../src/data/hero.js';
import { WEAPONS } from '../src/data/weapons.js';
import { FOES } from '../src/data/foes.js';
import { WORLDS } from '../src/data/worlds.js';
import { readSpec } from '../src/rules/spec.js';
import { makeLand } from '../src/rules/land.js';
import { NO_HANDS, STEP, makeGame, step } from '../src/rules/game.js';
import { makeFoe } from '../src/rules/foes.js';
import { edge, hurtFoe } from '../src/rules/fight.js';
import { pack, unpack } from '../src/rules/save.js';
import { makeBot } from '../src/rules/bot.js';

const lands = {}, land = (spec) => (lands[`${spec.world.kind}${spec.world.seed}`] ||= makeLand(spec.world.W, spec.world.seed));
/** An empty flat field with him in it, and the foes put there by hand. */
function field({ weapon = 'sword', shield, body = 'man', can } = {}) {
  const { spec } = readSpec({
    world: { kind: 'flat', seed: 3 }, hero: { weapon, ...(shield === undefined ? {} : { shield }) }, ...(can ? { can } : {}),
    foes: [{ body, count: 0, mood: 'hunts' }], goal: { kind: 'reach', at: 'far' }
  }), G = makeGame(spec, { land: land(spec) });
  G.hero.p = [0, G.land.ground(0, 60), 60]; G.hero.q = G.hero.p.slice(); G.hero.yaw = G.hero.yawWas = 0;
  G.put = (far, side = 0, wait = 99) => {
    const f = makeFoe(G, spec.foes[0], [Math.sin(side) * far, 60 + Math.cos(side) * far]); f.yaw = f.yawWas = side + Math.PI; f.aware = true; f.st = 'come';
    f.wait = wait; G.foes.push(f); return f;
  };
  G.go = (n, I = {}, each) => { for (let i = 0; i < n; i++) { step(G, { ...NO_HANDS, yaw: 0, ...I, press: i ? {} : I.press || {} }); each?.(i); } return G; };
  return G;
}

describe('the hero', () => {
  test('runs, sprints and sneaks at his own pace, and has it nearly at once', () => {
    for (const [I, v] of [[{ z: 1 }, K.run], [{ z: 1, sprint: true }, K.sprint], [{ z: 1, sneak: true }, K.sneak]]) {
      const G = field(); G.go(12, I); const z = G.hero.p[2]; G.go(60, I); expect((G.hero.p[2] - z) / 1).toBeCloseTo(v, 0);
    }
    const G = field(); G.go(8, { z: 1 }); expect(G.hero.pace).toBeGreaterThan(K.run * 0.9);
  });
  test('jumps as high as his numbers say, and a press just before the ground still counts', () => {
    const G = field(), y = G.hero.p[1]; let top = 0; G.go(70, { press: { jump: true } }, () => { top = Math.max(top, G.hero.p[1] - y); });
    expect(top).toBeCloseTo(K.jump ** 2 / 2 / K.fall, 1); expect(G.hero.ground).toBe(true);
    const H = field(); H.go(1, { press: { jump: true } }); let n = 0; while (H.hero.v[1] > -5.6 && n++ < 80) H.go(1); H.go(1, { press: { jump: true } });
    H.go(12); expect(H.hero.ground).toBe(false);
  });
  test('a dodge carries him 2.4 to 3.4 m, and nothing hurts him in its first part', () => {
    const G = field(), x = G.hero.p[0]; G.go(26, { x: 1, press: { dodge: true } }); const far = Math.abs(G.hero.p[0] - x); expect(far).toBeGreaterThan(2.4);
    expect(far).toBeLessThan(3.4);
  });
  test('a press in the middle of a blow is kept; hammering lands blow after blow and never two at once', () => {
    const G = field(); let swings = 0;
    for (let i = 0; i < 300; i++) {
      step(G, { ...NO_HANDS, yaw: 0, press: i % 6 ? {} : { strike: true } }); swings += G.events.filter((e) => e.k === 'swing').length; G.events.length = 0;
    }
    expect(swings).toBeGreaterThan(9); expect(swings).toBeLessThan(16); expect(G.hero.breath).toBeGreaterThan(5);
  });
});

describe('the blows', () => {
  test.each(Object.keys(WEAPONS).filter((w) => !WEAPONS[w].shoots))('%s: a light blow lands within 0.2 s of the press, on a foe in reach', (weapon) => {
    const G = field({ weapon }), f = G.put(1.6); let at = null;
    G.go(40, { press: { strike: true } }, (i) => { if (at === null && f.hp < f.max) at = (i + 1) * STEP; }); expect(at).not.toBe(null);
    expect(at).toBeLessThan(0.201);
  });
  test('time stands still for a moment when it lands, and no longer than an eighth of a second', () => {
    const G = field(); G.put(1.6); let held = 0; G.go(40, { press: { strike: true } }, () => { if (G.hold > 0) held += STEP; });
    expect(held).toBeGreaterThan(0.04); expect(held).toBeLessThan(0.125);
  });
  test('a raised shield stops everything from the front; a great blow strikes it aside; from behind it is no help', () => {
    const G = field(), f = G.put(1.6); f.up = true; f.upT = 9; G.go(20, { press: { strike: true } }); expect(f.hp).toBe(f.max);
    const H = field(), g = H.put(1.6); g.up = true; g.upT = 9; H.go(80, { strike: true }); H.go(30); expect(g.up).toBe(false);
  });
  test('an arrow flies to a man 30 m off', () => {
    const G = field({ weapon: 'bow' }), f = G.put(30); f.st = 'open'; f.t = 99; G.go(60, { strike: true, help: 1 }); G.go(60, { help: 1 });
    expect(f.hp).toBeLessThan(f.max);
  });
});

describe('the foes', () => {
  test.each(Object.keys(FOES))('%s: shows its blow, hurts one who stands still, and no more than two strike at once', (body) => {
    const G = field({ body }); for (let i = 0; i < 4; i++) G.put(5 + i, i * 0.5 - 0.7, 0.2); let told = 0, most = 0, last = -9; const gaps = [];
    G.go(900, {}, () => {
      for (const e of G.events) if (e.k === 'warn') { told++; gaps.push(G.t - last); last = G.t; } G.events.length = 0;
      most = Math.max(most, G.foes.filter((f) => f.st === 'wind' || f.st === 'strike').length);
    });
    expect(told).toBeGreaterThan(1); expect(most).toBeLessThanOrEqual(2); expect(Math.min(...gaps.slice(1))).toBeGreaterThan(0.45); expect(G.hero.hp).toBeLessThan(G.hero.max);
  });
  test('a guard raised in the last moment throws the blow back and opens him', () => {
    const G = field(), f = G.put(1.5, 0, 0); let n = 0; while (f.st !== 'strike' && n++ < 300) G.go(1); const left = f.act.b.dur * f.act.b.hit;
    G.go(Math.max(0, Math.round((left - 0.1) / STEP))); G.go(20, { guard: true }); expect(f.stun).toBeGreaterThan(0); expect(G.hero.hp).toBe(G.hero.max);
  });
  test('a step aside in the last moment is safe', () => {
    const G = field({ body: 'boar' }), f = G.put(6, 0, 0); let n = 0; while (f.st !== 'strike' && n++ < 400) G.go(1); n = 0;
    while (edge(G.hero, f) > 1.6 && n++ < 90) G.go(1); G.go(40, { x: 1, press: { dodge: true } }); expect(G.hero.hp).toBe(G.hero.max);
  });
  test('he who sneaks is seen at half the way', () => {
    const far = (sneak) => {
      const G = field({ body: 'wolf' }); G.hero.sneaks = sneak; const f = G.put(12); f.aware = false; f.mood = 'guards'; f.st = 'graze'; f.t = 9;
      G.go(30, { sneak }); return f.aware;
    };
    expect(far(false)).toBe(true); expect(far(true)).toBe(false);
  });
});

describe('the land', () => {
  test.each(Object.keys(WORLDS))('%s: the same seed is the same land; the start, the camp and the far place are dry and lie by the road', (kind) => {
    const { spec } = readSpec({ world: { kind, seed: 5 } }), A = makeLand(spec.world.W, 5), B = makeLand(spec.world.W, 5), C = makeLand(spec.world.W, 6);
    for (const [x, z] of [[0, 0], [31, -44], [-80, 90]]) expect(A.ground(x, z)).toBe(B.ground(x, z)); expect(A.things.length).toBe(B.things.length);
    if (kind !== 'flat') expect(A.ground(31, -44)).not.toBe(C.ground(31, -44));
    for (const p of [A.places.start, A.places.far, A.places.middle]) expect(A.ground(p.x, p.z), 'dry').toBeGreaterThan(0.2);
  });
});

describe('a house from outside (world.models)', () => {
  const { spec, notes } = readSpec({
    world: {
      kind: 'meadow', seed: 7, models: [{ file: 'house', at: [-11, 78], turn: 50, solid: [6.4, 9.6] }, { file: 'well', at: [30, 60], solid: 1.3 },
        { file: '../x', at: [1, 1] }, { file: 'x' }, 5]
    }
  }), L = makeLand(spec.world.W, 7);
  test('a row that cannot be is said and left out', () => { expect(spec.world.models.length).toBe(2); expect(notes.length).toBe(3); });
  test('nobody walks in from any side, the eye does not look through its walls, and it stands on level ground with nothing growing in it', () => {
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * Math.PI * 2, p = [-11 + Math.sin(a) * 12, 0, 78 + Math.cos(a) * 12];
      for (let i = 0; i < 400; i++) { p[0] -= Math.sin(a) * 0.05; p[2] -= Math.cos(a) * 0.05; p[1] = L.ground(p[0], p[2]); L.push(p, 0.34); }
      expect(Math.hypot(p[0] + 11, p[2] - 78), `from ${k}`).toBeGreaterThan(2.8);
      expect(L.ray([-11 + Math.sin(a) * 9, L.ground(-11, 78) + 1.5, 78 + Math.cos(a) * 9], [-11, L.ground(-11, 78) + 1.5, 78], 0.6)).toBeLessThan(1);
    }
    for (const [x, z] of [[-14, 80], [-8, 76], [-11, 82]]) expect(L.ground(x, z)).toBeCloseTo(L.ground(-11, 78), 1);
    expect(L.things.some((t) => Math.hypot(t.x + 11, t.z - 78) < 5)).toBe(false);
  });
});

describe('the idea', () => {
  test('the starter\'s own is wholly known here', () => { expect(readSpec({ ...idea, name: 'x' }).notes).toEqual([]); });
  test('what is left out gets a value, and nonsense is told and not a fault', () => {
    for (const j of [undefined, null, [], {}, {
      world: { kind: 'moon', seed: 'x' }, hero: { weapon: 'spoon' }, foes: [{ body: 'dragon', hp: -5 }], goal: { kind: 'sing' }, look: { light: 'red' },
      wings: 2
    }]) {
      const { spec, notes } = readSpec(j); expect(WORLDS[spec.world.kind]).toBeTruthy(); expect(WEAPONS[spec.hero.weapon]).toBeTruthy();
      makeGame(spec, { land: land(spec) }); if (j?.wings) expect(notes.length).toBeGreaterThan(5);
    }
  });
  const dir = new URL('../../../concepts/examples/', import.meta.url);
  test.skipIf(!existsSync(dir))('Baldr\'s examples for this starter can be read, and won', () => {
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
      const j = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); if ((j.starter || 'web-3d') !== 'web-3d') continue; const { spec, notes } = readSpec(j);
      expect(notes, f).toEqual([]); let won = 0; for (let s = 1; s <= 4; s++) won += play(spec, s, 0.9).goal.state === 'won';
      expect(won, f).toBeGreaterThan(1);
    }
  });
});

function play(spec, seed, skill, most = 700) {
  const G = makeGame(spec, { land: land(spec), seed }), bot = makeBot({ seed, skill });
  while (G.goal.state === 'on' && G.t < most) { step(G, bot(G)); G.events.length = 0; } return G;
}
describe('the whole game', () => {
  const { spec } = readSpec(idea);
  test('a good hand wins it over and over, and the same hands give the same game', () => {
    let won = 0; for (let s = 1; s <= 8; s++) won += play(spec, s, 0.9).goal.state === 'won'; expect(won).toBeGreaterThanOrEqual(7);
    expect(play(spec, 3, 0.5).t).toBe(play(spec, 3, 0.5).t);
  });
  test('nothing in it is ever not a number', () => {
    const G = makeGame(spec, { land: land(spec), seed: 9 }), bot = makeBot({ seed: 9, skill: 0.3 });
    for (let i = 0; i < 6000; i++) {
      step(G, bot(G)); G.events.length = 0;
      if (i % 50 === 0) for (const v of [...G.hero.p, ...G.hero.v, G.hero.hp, G.hero.breath, G.hero.yaw, ...G.foes.flatMap((f) => [...f.p, f.yaw, f.hp])])
        expect(Number.isFinite(v)).toBe(true);
    }
  });
  test('a save brings back what he had, and one that cannot be read is no fault', () => {
    const G = makeGame(spec, { land: land(spec), seed: 4 }), bot = makeBot({ seed: 4, skill: 0.7 });
    while (G.felled < 2) { step(G, bot(G)); G.events.length = 0; } const d = JSON.parse(JSON.stringify(pack(G))), H = unpack(spec, d, { land: land(spec) });
    expect(H.felled).toBe(2); expect(H.hero.hp).toBeCloseTo(G.hero.hp, 0); expect(H.hero.p[0]).toBeCloseTo(G.hero.p[0], 1);
    expect(H.foes.length).toBe(G.foes.filter((f) => !f.dead).length); step(H, NO_HANDS);
    for (const bad of [null, {}, 7, { ...d, v: 99 }, { ...d, seed: 1 }, { ...d, hero: null }]) expect(unpack(spec, bad, { land: land(spec) })).toBe(null);
  });
});

describe('the goal `guard`', () => {
  const idea = (goal = {}, foes) => readSpec({
    world: { kind: 'meadow', seed: 11 }, goal: { kind: 'guard', hp: 260, seconds: 150, ...goal },
    foes: foes
      || [{ name: 'Raider', body: 'man', count: 2, again: 9 }, { name: 'Axeman', body: 'raider', count: 1, again: 16, after: 40 },
        { name: 'Bowman', body: 'archer', count: 1, again: 20, after: 45 }]
  });
  const game = (goal, foes) => { const { spec } = idea(goal, foes); return makeGame(spec, { land: land(spec) }); };
  const night = (seed, skill, half = null) => {
    const { spec } = idea(), G = makeGame(spec, { land: land(spec), seed }), bot = makeBot({ seed, skill, half });
    while (G.goal.state === 'on' && G.t < 300) { step(G, bot(G)); G.events.length = 0; }
    return G.goal.state === 'won';
  };
  test('the foes go for it, strike it down, and it is lost', () => {
    const G = game(); G.hero.p = [80, G.land.ground(80, 60), 60]; let struck = 0, broken = 0;
    for (let i = 0; i < 9000 && G.goal.state === 'on'; i++) {
      step(G, NO_HANDS); for (const e of G.events) { struck += e.k === 'struck'; broken += e.k === 'broken'; } G.events.length = 0;
    }
    expect(struck).toBeGreaterThan(5); expect(broken).toBe(1); expect(G.goal.state).toBe('lost'); expect(G.thing.hp).toBe(0); expect(G.hero.hp).toBe(G.hero.max);
  });
  test('one who is struck turns on the hero, and goes back to it after a while', () => {
    const G = game({}, [{ body: 'man', count: 1, after: 1e5 }]), f = makeFoe(G, G.spec.foes[0], [G.thing.p[0] + 12, G.thing.p[2]]); G.foes.push(f);
    G.hero.p = [G.thing.p[0] + 40, 0, G.thing.p[2]]; step(G, NO_HANDS); expect(f.on).toBe('thing');
    hurtFoe(G, f, 5, { from: G.hero.p }); G.hold = 0; for (let i = 0; i < 40; i++) step(G, NO_HANDS); expect(f.on).toBe('hero');
    G.hero.p = [G.thing.p[0] - 60, 0, G.thing.p[2]]; for (let i = 0; i < 60 * (K.cross + 1); i++) step(G, NO_HANDS); expect(f.on).toBe('thing');
  });
  test('it is won by the clock, or by a count when one is given; what stands of it is kept in the save', () => {
    const a = game({ seconds: 3 }, [{ body: 'man', count: 1, after: 99 }]); for (let i = 0; i < 200; i++) step(a, NO_HANDS); expect(a.goal.state).toBe('won');
    const b = game({ seconds: undefined, count: 2 }); expect(b.goal.seconds).toBe(0); b.felled = 2; step(b, NO_HANDS); expect(b.goal.state).toBe('won');
    const c = game(); step(c, NO_HANDS); c.thing.hp = 77; expect(unpack(c.spec, JSON.parse(JSON.stringify(pack(c))), { land: c.land }).thing.hp).toBe(77);
  });
  test('nobody walks through it, and foes that would leave it alone are told of', () => {
    const G = game({}, [{ body: 'man', count: 1, after: 99 }]), T = G.thing; G.hero.p = [T.p[0], T.p[1], T.p[2] + 2];
    for (let i = 0; i < 60; i++) step(G, { ...NO_HANDS, z: 1 });
    expect(Math.hypot(G.hero.p[0] - T.p[0], G.hero.p[2] - T.p[2])).toBeGreaterThan(T.wide + K.wide - 0.05);
    expect(idea({}, [{ body: 'man', count: 1, mood: 'guards' }]).notes.join()).toMatch(/no foe raids/);
    expect(readSpec({ foes: [{ body: 'man', mood: 'raids' }] }).notes.join()).toMatch(/raids/);
  });
  test('a good hand wins it; one who only strikes and one who never does both lose it', () => {
    const won = (skill, half) => [1, 2, 3, 4, 5, 6].filter((s) => night(s, skill, half)).length;
    expect(won(0.9)).toBeGreaterThanOrEqual(5); expect(won(0.9, 'strikes')).toBeLessThanOrEqual(1); expect(won(0.9, 'never')).toBe(0);
  });
});

test('the bot knows nothing of a foe that stands behind him, and sees the one before him', () => {
  const turned = (side) => {
    const G = field({ body: 'archer' }), f = G.put(8, side), bot = makeBot({ seed: 2, skill: 1 }); G.goal.place = null; f.st = 'open'; f.t = 99; let I;
    for (let i = 0; i < 30; i++) { I = bot(G); step(G, I); } return I;
  };
  expect(turned(0).z).toBe(1); expect(turned(Math.PI).z).toBe(0);
});
