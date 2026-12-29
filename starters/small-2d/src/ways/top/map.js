// The field: rows of signs, drawn by hand in game.json ("map": ["#####", ...]) or made here from a seed; every open place can be walked to.
//   #  a wall indoors, a thicket outside     b  one block (a tree, a crate)     w  water     ,  a path     .  open ground
//   S  where he begins     D  the door     o  something to take     +  a heart     1 2 3  a foe, by its row in "foes"
import { chance, int, pick, range, seed, shuffle } from '../../base/rng.js';
import { fbm } from '../../base/ease.js';
export function make(sd, level, o) {
  const r = seed(sd * 97 + level * 613 + 3), w = Math.min(60, Math.round(o.field[0] * (1 + level * 0.12))), h = Math.min(60, Math.round(o.field[1] * (1 + level * 0.12))), g = Array.from({ length: h }, () => Array(w).fill('.')), n = sd + level * 11;
  if (o.indoor) rooms(g, r, w, h); else {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y), t = fbm(x * 0.21, y * 0.21, n); if (e < 2 + fbm(x * 0.3, y * 0.3, n + 5) * 1.6) g[y][x] = '#'; else if (t > 0.62) g[y][x] = '#'; else if (t > 0.5 && chance(r, 0.22)) g[y][x] = 'b'; else if (chance(r, 0.02)) g[y][x] = 'b'; }
    for (let i = 0; i < Math.round((w * h) / 420) && o.water; i++) { const cx = int(r, 5, w - 6), cy = int(r, 5, h - 6), a = range(r, 1.4, 2.6), b = range(r, 1.2, 2); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1) g[y][x] = 'w'; }
  }
  // the largest open part is the field; other pockets are filled
  const open = (x, y) => g[y]?.[x] === '.' || g[y]?.[x] === ',', part = Array.from({ length: h }, () => Array(w).fill(0)); let best = [], id = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y) && !part[y][x]) { const all = [[x, y]]; part[y][x] = ++id; for (let i = 0; i < all.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = all[i][0] + dx, Y = all[i][1] + dy; if (open(X, Y) && !part[Y][X]) { part[Y][X] = id; all.push([X, Y]); } } if (all.length > best.length) best = all; }
  const mine = part[best[0][1]][best[0][0]]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y) && part[y][x] !== mine) g[y][x] = '#';
  const roomy = best.filter(([x, y]) => [-1, 0, 1].every((a) => [-1, 0, 1].every((b) => open(x + a, y + b)))), wide = roomy.length > 20 ? roomy : best;
  const S = wide.reduce((m, q) => (q[1] - Math.abs(q[0] - w / 2) * 0.4 > m[1] - Math.abs(m[0] - w / 2) * 0.4 ? q : m)); g[S[1]][S[0]] = 'S';
  const far = steps(g, S), left = shuffle(r, wide.filter(([x, y]) => g[y][x] === '.' && far[y][x] > 4)), put = (c, list, gap) => { for (let k = gap; k >= 0; k--) for (const q of list) if (g[q[1]][q[0]] === '.' && !used.some((u) => Math.hypot(u[0] - q[0], u[1] - q[1]) < k)) { g[q[1]][q[0]] = c; used.push(q); return q; } return null; }, used = [S];
  let D = null; if (o.door) { D = left.reduce((m, q) => (far[q[1]][q[0]] > far[m[1]][m[0]] ? q : m), left[0]); g[D[1]][D[0]] = 'D'; used.push(D); path(g, S, D); }
  for (let i = 0; i < o.things; i++) put('o', left, 6);
  for (const [c, count] of o.foes) for (let i = 0; i < count; i++) put(c, left.filter(([x, y]) => far[y][x] > 7), 4);
  if (o.hearts) for (let i = 0; i < 1 + (level > 0 ? 1 : 0); i++) put('+', left, 5);
  return g.map((q) => q.join(''));
}
function rooms(g, r, w, h) { // rooms and passages dug out of the whole
  for (const q of g) q.fill('#'); const all = [];
  for (let i = 0; i < 60 && all.length < Math.round((w * h) / 62); i++) { const a = int(r, 4, 8), b = int(r, 4, 6), x = int(r, 1, w - a - 2), y = int(r, 2, h - b - 2); if (all.some((q) => x < q.x + q.a + 1 && x + a + 1 > q.x && y < q.y + q.b + 2 && y + b + 2 > q.y)) continue; all.push({ x, y, a, b }); for (let j = 0; j < b; j++) for (let k = 0; k < a; k++) g[y + j][x + k] = '.'; }
  for (let i = 1; i < all.length; i++) { const p = all[i], q = all.slice(0, i).reduce((m, c) => (Math.hypot(c.x - p.x, c.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? c : m)); dig(g, p, q); if (i > 2 && chance(r, 0.3)) dig(g, p, pick(r, all.slice(0, i))); }
  for (const p of all) for (const [x, y] of [[p.x, p.y], [p.x + p.a - 1, p.y], [p.x, p.y + p.b - 1], [p.x + p.a - 1, p.y + p.b - 1]]) if (chance(r, 0.4)) g[y][x] = 'b';
}
function dig(g, p, q) { let x = p.x + (p.a >> 1), y = p.y + (p.b >> 1); const X = q.x + (q.a >> 1), Y = q.y + (q.b >> 1), d = (a, b) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (g[b + j]?.[a + i] === '#' && b + j > 1 && b + j < g.length - 1 && a + i < g[0].length - 1) g[b + j][a + i] = '.'; }; while (x !== X) { d(x, y); x += Math.sign(X - x); } while (y !== Y) { d(x, y); y += Math.sign(Y - y); } }
const shut = (c) => c === '#' || c === 'b' || c === 'w' || c === undefined;
export function steps(g, from) { const far = g.map((q) => [...q].map(() => -1)), all = [from]; far[from[1]][from[0]] = 0; for (let i = 0; i < all.length; i++) { const [x, y] = all[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!shut(g[y + dy]?.[x + dx]) && far[y + dy][x + dx] < 0) { far[y + dy][x + dx] = far[y][x] + 1; all.push([x + dx, y + dy]); } } return far; }
function path(g, a, b) { const far = steps(g, a); let [x, y] = b; for (let i = 0; i < 400 && far[y][x] > 0; i++) { const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([X, Y]) => far[Y]?.[X] === far[y][x] - 1); [x, y] = next[(i >> 2) % next.length]; if (g[y][x] === '.') g[y][x] = ','; } }
