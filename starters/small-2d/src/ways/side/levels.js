// A level is rows of signs, read from the top. Drawn by hand in game.json ("levels": [[ ".....", ...], ...]) or made here from a seed.
//   .  air     #  ground      =  a plank: jumped up through, dropped through with down     ^  spikes     *  a spring
//   o  something to take      1 2 3  a foe, by its row in "foes"      >  a plank that goes to and fro     |  one that goes up and down
//   S  where he begins        F  the flag                             +  a heart
import { chance, int, pick, seed } from '../../base/rng.js';
import { N } from './numbers.js';
export function parse(rows) {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length, T = N.tile, l = { w, h, cells: rows.map((r) => [...r.padEnd(w, '.')]), things: [], foes: [], movers: [], springs: [], start: { x: T * 1.5, y: 0 }, flag: null };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = l.cells[y][x], X = (x + 0.5) * T, Y = (y + 1) * T; let left = '.';
    if (c === '#' || c === '=' || c === '^') left = c; else if (c === 'o' || c === '+') l.things.push({ x: X, y: Y - T / 2, heart: c === '+' }); else if (/[1-9]/.test(c)) l.foes.push({ row: +c - 1, x: X, y: Y }); else if (c === 'S') l.start = { x: X, y: Y }; else if (c === 'F') l.flag = { x: X, y: Y };
    else if (c === '>' || c === '|') { if (x > 0 && rows[y][x - 1] === c) { left = '.'; } else { let n = 1; while (rows[y][x + n] === c) n++; l.movers.push({ x0: x * T, y0: y * T, w: n * T, up: c === '|' }); } } else if (c === '*') { l.springs.push({ x: X, y: Y }); }
    l.cells[y][x] = left;
  }
  return l;
}
// Made from pieces laid one after another. A piece asks the numbers what he can reach, so a level can always be done: the bot plays it in the test.
export function make(sd, level, o) {
  const r = seed(sd * 131 + level * 977 + 5), H = 13, long = Math.round(o.long * (1 + level * 0.22)), hard = Math.min(1, level * 0.28 + 0.12), g = Array.from({ length: H }, () => []), foes = Math.max(0, o.foes);
  let x = 0, top = 9; // the row of the ground's surface
  const put = (cx, cy, c) => { if (cy >= 0 && cy < H) { while (g[cy].length <= cx) g[cy].push('.'); g[cy][cx] = c; } };
  const land = (n, t = top) => { for (let i = 0; i < n; i++, x++) for (let y = 0; y < H; y++) put(x, y, y >= t ? '#' : '.'); };
  const hole = (n) => { for (let i = 0; i < n; i++, x++) for (let y = 0; y < H; y++) put(x, y, '.'); };
  const arc = (from, n, y, up = 1) => { for (let i = 0; i < n; i++) put(from + i, Math.round(y - Math.sin(((i + 0.5) / n) * Math.PI) * up), 'o'); };
  const foe = (fx, t = top) => { if (foes && x > 14) put(fx, t - 1, String(int(r, 1, Math.min(foes, 1 + Math.floor(level * 0.7 + 1.2))))); };
  const pieces = {
    flat: () => { const n = int(r, 5, 8), a = x; land(n); if (chance(r, 0.55)) arc(a + 1, 3, top - 1, 0); else foe(a + n - 2); },
    gap: () => { land(2); const n = int(r, 2, 3), a = x; hole(n); arc(a, n, top - 3, 1); land(3); },
    up: () => { land(2); const n = int(r, 1, 2); top = Math.max(5, top - n); const a = x; land(int(r, 4, 6)); if (chance(r, 0.5)) foe(a + 3); else arc(a + 1, 2, top - 1, 0); },
    down: () => { land(2); top = Math.min(10, top + int(r, 1, 3)); const a = x; land(int(r, 4, 6)); if (chance(r, 0.4)) foe(a + 3); },
    planks: () => { land(1); const n = int(r, 2, 3); let y = top; for (let i = 0; i < n; i++) { const d = int(r, -2, 1); hole(d < -1 ? 1 : 2); y = Math.max(4, Math.min(top - 1, y + d)); const w = int(r, 2, 3), a = x; hole(w); for (let j = 0; j < w; j++) { put(a + j, y, '='); put(a + j, y - 1, 'o'); } } hole(1); top = Math.min(10, Math.max(6, y + int(r, 0, 2))); land(4); },
    high: () => { const a = x, n = int(r, 8, 10); land(n); for (let j = 2; j < 5; j++) put(a + j, top - 2, '='); for (let j = 5; j < n - 1; j++) { put(a + j, top - 4, '='); put(a + j, top - 5, 'o'); } foe(a + n - 3); },
    spikes: () => { const a = x, n = int(r, 1, 2); land(3); land(n); land(3); for (let i = 0; i < n; i++) put(a + 3 + i, top - 1, '^'); arc(a + 2, n + 2, top - 3, 1); },
    ride: () => { land(2); const n = int(r, 5, 6), a = x; hole(n); put(a + 1, top, '>'); put(a + 2, top, '>'); arc(a + 1, n - 2, top - 3, 1); land(4); },
    spring: () => { if (top < 8) return pieces.flat(); land(3); const a = x; land(1); put(a, top - 1, '*'); land(1); const b = x; land(5); for (let j = 1; j < 5; j++) { put(b + j, top - 5, '='); put(b + j, top - 6, 'o'); } if (chance(r, 0.4)) put(b + 4, top - 6, '+'); },
    hill: () => { const a = x; land(2); for (let i = 1; i <= 2; i++) land(2, top - i); foe(a + 5, top - 2); land(3, top - 2); land(2, top - 1); land(1); arc(a + 6, 3, top - 4, 1); },
  };
  land(7); put(2, top - 1, 'S'); let was = 'flat';
  while (x < long) {
    const all = ['flat', 'gap', 'up', 'down', 'high', 'hill', ...(x > 24 || level ? ['planks', 'spring', 'gap'] : []), ...(level || x > 40 ? ['spikes', 'ride'] : []), ...(hard > 0.5 ? ['ride', 'planks', 'spikes'] : [])];
    let p = pick(r, all.filter((k) => k !== was)); if (p === 'up' && top <= 6) p = 'down'; if (p === 'down' && top >= 10) p = 'up'; pieces[p](); was = p;
  }
  land(9); put(x - 5, top - 1, 'F');
  const w = Math.max(...g.map((q) => q.length)); return g.map((q) => { while (q.length < w) q.push('.'); return q.join(''); });
}
