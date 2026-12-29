// The rules of each way, played without a screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { WAYS } from '../src/ways/index.js';
import { fill } from '../src/idea.js';
import { next, seed } from '../src/base/rng.js';
console.info = () => {};
const DT = 1 / 120, V = { w: 360, h: 780 }, NEED = { side: 0.8, top: 0.9, tap: 0.8, grid: 0.7, car: 0.5, _blank: 0.9 }; const BLANK = new URL('../src/ways/_blank/way.js', import.meta.url), ALL = { ...WAYS, ...(existsSync(BLANK) && { _blank: await import(BLANK.href) }) }; // how many of its games the bot must win: less means too hard, or broken; a way with no row here: 0.6
const here = new URL('../src/ways/', import.meta.url);
const run = (way, idea, sd, level, seconds, hand) => { const s = way.make(idea, sd, level, null, V), h = hand ?? way.bot(), said = []; while (!s.over && s.t < seconds) for (const e of way.step(s, DT, h(s, DT))) said.push(e.e); return { s, said }; };
for (const [name, way] of Object.entries(ALL)) {
  WAYS[name] = way;
  test(`${name}: its rules know nothing of a screen or a clock`, () => { for (const f of readdirSync(new URL(name, here))) if (!['view.js', 'way.js'].includes(f)) { const code = readFileSync(new URL(`${name}/${f}`, here), 'utf8').replace(/\/\/.*$/gm, ''); assert.ok(!/\b(window|document|Date|performance)\b|Math\.random/.test(code), f); } });
  test(`${name}: the bot plays it through`, () => { const idea = fill({ play: name }), n = name === 'car' ? 6 : 12; let won = 0; for (let i = 0; i < n; i++) { const { s } = run(way, idea, 11 + i, i % 3, 240); assert.ok(s.over, `not over after 4 minutes, seed ${11 + i}`); won += s.over === 'won'; } assert.ok(won / n >= (NEED[name] ?? 0.6), `it won ${won} of ${n}, and should win ${NEED[name] ?? 0.6} of them (NEED, at the top of this file)`); });
  test(`${name}: the same seed is the same game`, () => { const idea = fill({ play: name }), a = run(way, idea, 5, 1, 20), b = run(way, idea, 5, 1, 20); assert.deepEqual(a.said, b.said); assert.equal(JSON.stringify(a.s.p ?? a.s.me ?? a.s.cells), JSON.stringify(b.s.p ?? b.s.me ?? b.s.cells)); });
  test(`${name}: hands that press anything break nothing`, () => {
    for (let sd = 1; sd <= 4; sd++) { const g = seed(sd), r = () => next(g), idea = fill({ play: name }); let h = { x: 0, y: 0, taps: [] }; const { s } = run(way, idea, sd, 0, 40, () => { const q = () => r() < 0.06; if (r() < 0.05) h = { x: Math.sign(r() - 0.5), y: r() < 0.6 ? 0 : Math.sign(r() - 0.5), keyed: true, a: r() < 0.4, b: r() < 0.3 }; return { ...h, ap: q(), bp: q(), lp: q(), rp: q(), upp: q(), dp: q(), up: q(), down: q(), taps: q() ? [{ x: r() * 400, y: r() * 700 }] : [], drag: null }; }); for (const o of [s.p, s.me].filter(Boolean)) for (const k of ['x', 'y', 'vx', 'vy']) assert.ok(o[k] === undefined || Number.isFinite(o[k]), `${k} = ${o[k]}`); }
  });
  test(`${name}: an idea with next to nothing in it still plays`, () => { const idea = fill({ name: 'X', line: 'Y', play: name, goal: {}, hero: {} }); assert.ok(idea.goal.say && idea.goal.won); run(way, idea, 3, 0, 5); });
}
