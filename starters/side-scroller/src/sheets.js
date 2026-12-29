/* Sheets: an Art Director's painted figures instead of the drawn one, for when a game has them. A set is one script, assets/sheets/<name>.js
   (tools/pack.mjs sheet), with window.__SHEETS[name] = { meta, images: { file: path } }; meta: { px: picture points a unit, frame: { w, h },
   anchor: { x, y } the foot, anims: { idle: { frames, fps, sheets: { body: file }, stride, contact, rects } } }. Seen from the side there is
   one facing, looking right, turned over for the left. rects: each frame cut to its own pixels, six numbers a frame (x, y, w, h in the
   sheet, then its corner in the frame; library/tools/framepack.mjs). Pictures are fetched when first asked for; until all of a clip is there
   nothing is drawn and the caller draws the figure itself. After the mended starters/browser-2.5d (eight facings, letting go). Loads in Node. */
var Sheets = (function () {
  const sets = {}, table = () => (typeof window !== 'undefined' && window.__SHEETS) || {};
  function load(name) { const s = table()[name]; if (!s) return null; return sets[name] || (sets[name] = { name: name, meta: s.meta, paths: s.images, px: s.meta.px || 6, img: {} }); }
  function image(H, f) { let im = H.img[f]; if (!im) { im = H.img[f] = new Image(); im.src = H.paths[f]; if (im.decode) im.decode().catch(() => { /* the page tells of it itself */ }); } return im.complete && im.naturalWidth ? im : null; }
  function ready(H, clip) { const a = H.meta.anims[clip]; if (!a) return false; let ok = true; for (const l in a.sheets) if (!image(H, a.sheets[l])) ok = false; return ok; }
  function draw(c, H, clip, frame, x, y, face) {   /* false, and nothing drawn, while a layer is missing: never half a man */
    if (!ready(H, clip)) return false; const a = H.meta.anims[clip], fr = a.frame || H.meta.frame, an = a.anchor || H.meta.anchor, s = 1 / H.px; c.save(); c.translate(x, y); if (face < 0) c.scale(-1, 1);
    for (const l in a.sheets) { const im = H.img[a.sheets[l]], r = a.rects && a.rects[l], i = frame * 6; if (!r) c.drawImage(im, frame * fr.w, 0, fr.w, fr.h, -an.x * s, -an.y * s, fr.w * s, fr.h * s); else if (r[i + 2]) c.drawImage(im, r[i], r[i + 1], r[i + 2], r[i + 3], (r[i + 4] - an.x) * s, (r[i + 5] - an.y) * s, r[i + 2] * s, r[i + 3] * s); } c.restore(); return true;
  }
  /* which frame: by time (he stands), by the ground covered (a run: the feet never slide), or through a blow */
  const byTime = (a, t) => Math.floor(t * (a.fps || 8)) % a.frames, byWay = (a, dist) => Math.floor(dist / (a.stride || 40) * a.frames) % a.frames;
  function through(a, t, lands, all) { const n = a.contact === undefined ? Math.floor(a.frames / 2) : a.contact, f = t < lands ? t / lands * n : n + (t - lands) / Math.max(0.001, all - lands) * (a.frames - n); return Math.max(0, Math.min(a.frames - 1, Math.floor(f))); }
  function clipOf(H, v) {                    /* what he does, as a clip and a frame, from the same numbers the rig reads */
    const A = H.meta.anims, one = (n, f) => (A[n] ? { clip: n, frame: f(A[n]) } : null), end = (t) => (a) => Math.min(a.frames - 1, Math.floor(t * (a.fps || 12)));
    return (v.down > 0 && one('down', end(v.down))) || (v.hurt > 0 && one('hurt', end(0.3 - v.hurt))) || (v.swing < 0.3 && one('strike', (a) => through(a, v.swing, 0.05, 0.3))) || (v.climb && one('climb', (a) => byWay(a, v.climbed))) || (!v.ground && (one(v.vy < 0 ? 'jump' : 'fall', end(v.air || 0)) || one('jump', end(v.air || 0)))) || (v.moving && one('run', (a) => byWay(a, v.dist))) || one('idle', (a) => byTime(a, v.t));
  }
  return { load: load, ready: ready, draw: draw, byTime: byTime, byWay: byWay, through: through, clipOf: clipOf };
})();
if (typeof module !== 'undefined') module.exports = Sheets;
