// Plays "grid" by the same wishes as a hand: takes the group that holds most of what is asked for; turns cards and remembers what it saw.
import { group } from './rules.js';
export function bot() {
  let wait = 0.5; const seen = new Map();
  return (s, dt) => {
    const h = { x: 0, y: 0, taps: [] }; if (s.end) return h; wait -= dt; if (wait > 0) return h; const tap = (c) => { h.taps = [{ x: c.x + 0.5, y: c.y + 0.5 }]; };
    if (s.pairs) { wait = 0.42; const left = s.cells.filter((c) => c && !c.done && !c.open), a = s.open.length === 1 ? s.open[0] : null; for (const c of s.cells) if (c?.open) seen.set(c.id, c.k); if (a) { const b = left.find((c) => seen.get(c.id) === a.k && c.id !== a.id) ?? left.find((c) => !seen.has(c.id)) ?? left[0]; seen.set(b.id, b.k); tap(b); } else { const two = left.find((c) => seen.has(c.id) && left.some((d) => d !== c && seen.get(d.id) === seen.get(c.id))) ?? left.find((c) => !seen.has(c.id)) ?? left[0]; if (two) { seen.set(two.id, two.k); tap(two); } } return h; }
    wait = 0.7; let best = null; const done = new Set(); for (const c of s.cells) { if (!c || done.has(c)) continue; const g = group(s, c.x, c.y); for (const q of g) done.add(q); if (g.length < 2 && !c.bright) continue; const mine = c.k === s.what ? g.length : 0, v = mine * 3 + (g.length >= 6 ? 4 : 0) + g.length * 0.4 + (g.some((q) => q.bright) ? 3 : 0) + c.y * 0.01; if (!best || v > best.v) best = { v, c }; } if (best) tap(best.c); return h;
  };
}
