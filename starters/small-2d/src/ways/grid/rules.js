// The rules of "grid". The board is always settled at once and every press counts; only the drawing takes its time.
import { pick, range, seed, shuffle } from '../../base/rng.js';
import { N } from './numbers.js';
export function make(idea, sd, level = 0, keep = null) {
  const G = idea.goal, pairs = idea.board === 'pairs', kinds = idea.things.map((q) => q.thing ?? q), s = { t: 0, r: seed(sd * 41 + level * 17), over: null, end: 0, level, levels: Math.max(1, idea.levels ?? 1), pairs, kinds, kind: G.kind, what: kinds.includes(G.what) ? G.what : kinds[0], score: keep?.score ?? 0, got: 0, moves: 0, left: G.seconds ?? null, row: 0, ids: 0, cur: null, hearts: 1, most: 1, still: 0 };
  if (pairs) {
    const size = idea.size ?? N.pairs.sizes[Math.min(level, N.pairs.sizes.length - 1)]; [s.cols, s.rows] = size; const n = Math.floor((s.cols * s.rows) / 2), list = []; for (let i = 0; i < n; i++) list.push(kinds[i % kinds.length], kinds[i % kinds.length]); shuffle(s.r, list);
    s.cells = Array.from({ length: s.cols * s.rows }, (_, i) => (i < list.length ? { id: i, k: list[i], open: false, done: false, t: 9, x: i % s.cols, y: Math.floor(i / s.cols) } : null)); s.need = n; s.open = []; s.back = 0; s.best = n; s.limit = idea.moves ?? null;
  } else {
    [s.cols, s.rows] = idea.size ?? [N.groups.cols, N.groups.rows]; s.use = kinds.slice(0, Math.min(kinds.length, 4 + (level >> 1))); if (!s.use.includes(s.what)) s.use[0] = s.what; s.cells = Array(s.cols * s.rows).fill(null); for (let y = s.rows - 1; y >= 0; y--) for (let x = 0; x < s.cols; x++) s.cells[y * s.cols + x] = piece(s, x, y, y - s.rows - 1);  s.need = G.kind === 'score' ? 0 : Math.round((G.count ?? 16) * (1 + level * 0.12)); s.limit = idea.moves ?? (s.need ? Math.round(s.need * N.groups.moves[Math.min(6, s.use.length)] * (1 - level * 0.04)) : N.groups.free); if (!any(s)) mix(s);
  }
  return s;
}
const piece = (s, x, y, from) => ({ id: ++s.ids, k: s.use && pick(s.r, s.use), x, y, from: from ?? y, t: 0 });
export const cellAt = (s, x, y) => (x >= 0 && y >= 0 && x < s.cols && y < s.rows ? s.cells[y * s.cols + x] : null);
export function group(s, x, y) { const c = cellAt(s, x, y); if (!c) return []; const all = [c], seen = new Set([c]); for (const q of all) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = cellAt(s, q.x + dx, q.y + dy); if (n && n.k === c.k && !seen.has(n)) { seen.add(n); all.push(n); } } return all; }
export const any = (s) => s.cells.some((c) => c && (c.bright || group(s, c.x, c.y).length >= N.groups.least));
function mix(s) { for (let i = 0; i < 40; i++) { const k = shuffle(s.r, s.cells.map((c) => c.k)); s.cells.forEach((c, j) => { c.k = k[j]; }); if (any(s)) return; } s.cells[0].k = s.cells[1].k; }
function choose(s, x, y, ev) {
  const c = cellAt(s, x, y); if (!c) return; s.cur = { x, y };
  if (s.pairs) {
    if (c.done || c.open) return; if (s.open.length === 2) close(s, ev); c.open = true; c.t = 0; s.open.push(c); ev.push({ e: 'flip', x, y, sound: 'flip' }); if (s.open.length < 2) return; s.moves++; const [a, b] = s.open;
    if (a.k === b.k) { a.done = b.done = true; s.open = []; s.got++; s.row++; const n = 10 * s.row; s.score += n; ev.push({ e: 'take', cells: [a, b], x, y, n, match: true, sound: 'match', pitch: 1 + s.row * 0.05, hold: N.hold.match }); } else { s.row = 0; s.back = N.pairs.back; }
    return;
  }
  let g = group(s, x, y); if (g.length < N.groups.least && !c.bright) { ev.push({ e: 'no', x, y, sound: 'tap', pitch: 0.7 }); return; }
  const all = new Set(g), bright = [...all].filter((q) => q.bright); while (bright.length) { const b = bright.pop(); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = cellAt(s, b.x + i, b.y + j); if (n && !all.has(n)) { all.add(n); if (n.bright) bright.push(n); } } }
  g = [...all]; s.moves++; const n = g.length * (g.length - 1) + 1, big = g.length >= N.groups.big, mine = g.filter((q) => q.k === s.what).length; s.score += n; s.got += mine;
  for (const q of g) s.cells[q.y * s.cols + q.x] = null; if (big && !g.some((q) => q.bright)) { s.cells[y * s.cols + x] = { ...piece(s, x, y), k: c.k, bright: true, t: 9 }; }
  ev.push({ e: 'take', cells: g, x, y, n, big, mine, sound: big ? 'match' : 'pop', pitch: 1 + Math.min(12, g.length) * 0.05, hold: big ? N.hold.big : N.hold.take });
  for (let cx = 0; cx < s.cols; cx++) { let to = s.rows - 1; for (let cy = s.rows - 1; cy >= 0; cy--) { const q = s.cells[cy * s.cols + cx]; if (!q) continue; if (cy !== to) { s.cells[to * s.cols + cx] = q; s.cells[cy * s.cols + cx] = null; q.from = shown(q); q.y = to; q.t = 0; } to--; } for (let k = 0; to >= 0; to--, k++) s.cells[to * s.cols + cx] = piece(s, cx, to, -1.2 - k - range(s.r, 0, 0.3)); }
  if (!any(s)) { mix(s); ev.push({ e: 'mix', x: s.cols / 2, y: s.rows / 2, sound: 'flip' }); }
}
export function shown(q) { // the row where it is seen now: it falls like a thing with weight and gives a little when it lands
  const d = q.y - q.from; if (d <= 0) return q.y; const g = 46, T = Math.sqrt((2 * d) / g); if (q.t < T) return q.from + 0.5 * g * q.t * q.t; const u = q.t - T; return u < 0.16 ? q.y - Math.sin((u / 0.16) * Math.PI) * Math.min(0.12, d * 0.035) : q.y;
}
function close(s, ev) { for (const c of s.open) { c.open = false; c.t = 0; } s.open = []; s.back = 0; ev.push({ e: 'close', sound: 'flip', pitch: 0.85, vol: 0.6 }); }
export function step(s, dt, h) {
  const ev = []; if (s.over) return ev; s.t += dt; for (const c of s.cells) if (c) c.t += dt; if (s.end) { s.end += Math.sign(s.end) * dt; if (Math.abs(s.end) > 1.1) s.over = s.end > 0 ? 'won' : 'lost'; return ev; }
  if (s.left !== null && (s.left -= dt) <= 0) { s.left = 0; s.end = s.kind === 'score' ? 0.001 : -0.001; return ev; }
  if (s.back > 0 && (s.back -= dt) <= 0) close(s, ev);
  for (const q of h.taps ?? []) choose(s, Math.floor(q.x), Math.floor(q.y), ev);
  const dx = (h.rp ? 1 : 0) - (h.lp ? 1 : 0), dy = (h.dp ? 1 : 0) - (h.upp ? 1 : 0); if (dx || dy) { s.keyed = true; s.cur = s.cur ? { x: (s.cur.x + dx + s.cols) % s.cols, y: (s.cur.y + dy + s.rows) % s.rows } : { x: s.cols >> 1, y: s.rows >> 1 }; ev.push({ e: 'mark', sound: 'tap', vol: 0.35 }); } else if (h.ap) { s.keyed = true; s.cur ??= { x: s.cols >> 1, y: s.rows >> 1 }; choose(s, s.cur.x, s.cur.y, ev); }
  if (s.need && s.got >= s.need) { s.end = 0.001; if (s.limit) s.score += Math.max(0, s.limit - s.moves) * 10; ev.push({ e: 'goal', sound: 'lap' }); } else if (s.limit && s.moves >= s.limit && !s.open?.length) s.end = s.need ? -0.001 : 0.001;
  return ev;
}
