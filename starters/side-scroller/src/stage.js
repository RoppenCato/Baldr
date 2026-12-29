/* Stage: what can be stood on, bumped into and climbed, made by Level.read from a drawn map. Squares of 16 units.
   A hold is a line feet can land on, from above only: the top of the ground, a ledge (feet pass it from below), a slope, the top of a
   ladder: { x1, y1, x2, y2, ledge, slope, ladder }. Solid ground also stops him from the side and from below (Stage.solid).
   Stage.landing answers "do these feet meet a hold on their way down", Stage.under "what do they stand on". Loads in Node. */
var Stage = (function () {
  const SQUARE = 16;

  function rng(seed) { let a = seed >>> 0; return function () { a += 0x6D2B79F5; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function yAt(h, x) { if (h.y1 === h.y2) return h.y1; const k = Math.max(0, Math.min(1, (x - h.x1) / (h.x2 - h.x1))); return h.y1 + (h.y2 - h.y1) * k; }

  function solid(st, x, y) {                 /* is this point inside the ground? Slopes are not solid: they are lines to stand on */
    const c = Math.floor(x / SQUARE), r = Math.floor(y / SQUARE);
    if (c < 0 || c >= st.cols || r < 0) return false;
    return st.cells[Math.min(r, st.rows - 1)][c] === '#';
  }

  /* The highest hold these feet cross, falling from (x0, y0) to (x, y). One right under him counts before one he only hangs over (m units). */
  function landing(st, x0, y0, x, y, m) {
    let best = null, bestY = Infinity;
    for (const over of [0, m || 0]) {
      for (const h of st.holds) {
        if (x < h.x1 - over || x > h.x2 + over) continue;
        const now = yAt(h, x), before = yAt(h, x0);
        if (y0 <= before + 0.01 && y >= now - 0.01 && now < bestY) { best = h; bestY = now; }
      }
      if (best || !m) break;
    }
    return best;
  }

  function under(st, x, y, m, reach) {       /* what feet at (x, y) stand on; reach: how far up or down it may lie (a slope moves while he walks) */
    let best = null, gap = (reach || 0.5) + 0.001;
    for (const over of [0, m || 0]) {
      for (const h of st.holds) { if (x < h.x1 - over || x > h.x2 + over) continue; const d = Math.abs(yAt(h, x) - y); if (d < gap) { gap = d; best = h; } }
      if (best || !m) break;
    }
    return best;
  }

  function ladderAt(st, x, y, wide) { for (const l of st.ladders) if (Math.abs(x - l.x) <= (wide || 7) && y > l.y1 - 0.01 && y - 14 < l.y2) return l; return null; }

  function onSpikes(st, x, y, w) { for (const s of st.spikes) if (x + w / 2 > s.x1 + 2 && x - w / 2 < s.x2 - 2 && y > s.y - 7 && y < s.y + 6) return s; return null; }

  /* A body w wide and h tall goes from x to nx with its feet at y: where the ground lets it. */
  function along(st, x, nx, y, w, h, step) {
    const d = Math.sign(nx - x); if (!d) return nx;
    const side = nx + d * w / 2;
    for (let yy = y - (step || 6); yy > y - h + 1; yy -= 7) if (solid(st, side, yy) && !solid(st, x, yy)) return d > 0 ? Math.floor(side / SQUARE) * SQUARE - w / 2 - 0.01 : Math.ceil(side / SQUARE) * SQUARE + w / 2 + 0.01;
    return nx;
  }

  function ceiling(st, x, y, w, h) {         /* the head in the ground: the y at which it is out again, or null */
    const top = y - h;
    if (!solid(st, x - w / 2 + 2, top) && !solid(st, x + w / 2 - 2, top)) return null;
    return (Math.floor(top / SQUARE) + 1) * SQUARE + h + 0.01;
  }

  return { SQUARE: SQUARE, rng: rng, yAt: yAt, solid: solid, landing: landing, under: under, ladderAt: ladderAt, onSpikes: onSpikes, along: along, ceiling: ceiling };
})();
if (typeof module !== 'undefined') module.exports = Stage;
