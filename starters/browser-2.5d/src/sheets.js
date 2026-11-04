/* Sheets: sprite sheets in the Art Director's format, drawn by facing, clip and frame (studios/Art Director/docs/3d-to-sprites.md).
   A set is one script, assets/sheets/<name>.js (tools/pack.js sheet), that sets window.__SHEETS[name] = { meta, images: { file: path } }.
   meta: { frame: {w, h}, anchor: {x, y}, dirs: 8 or 4, layers: [...], anims: { clip: { frames, fps, sheets: { layer: file }, stride?, frame?, anchor? } } }
   A sheet is a row per facing, a column per frame, at PX pixels a unit. Images load lazily (a set's sheets can be hundreds of MB
   decoded: budgets and lazy loading were the Survival game's lesson 16); warm a clip before it is shown or draw a stand-in
   while it loads (draw returns false). Facings go clockwise from facing the camera: s, sw, w, nw, n, ne, e, se; an angle of 0
   points east and PI/2 south (screen down). Loads in Node for the tests (no document until a sheet is drawn). */
var Sheets = (function () {
  var PX = 3, DIRS8 = ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se'], DIRS4 = ['s', 'w', 'n', 'e'];
  function dirs(meta) { return (meta.dirs === 4 || (meta.dirs && meta.dirs.length === 4)) ? DIRS4 : DIRS8; }
  function dirOf(meta, face) { var n = dirs(meta).length, i = Math.round((face - Math.PI / 2) / (2 * Math.PI / n)); return ((i % n) + n) % n; }
  function load(name) {                      /* the set's numbers and the paths; nothing decoded yet */
    var SP = (typeof window !== 'undefined' && window.__SHEETS) || {}, set = SP[name]; if (!set) return null;
    return { name: name, meta: set.meta, paths: set.images, img: {}, px: set.meta.px || PX };
  }
  function image(H, file) {                  /* the picture, made on first use */
    var im = H.img[file]; if (!im) { im = H.img[file] = new Image(); im.src = H.paths[file]; }
    return (im.complete && im.naturalWidth) ? im : null;
  }
  function warm(H, clip) { var a = H.meta.anims[clip]; if (!a) return; for (var l in a.sheets) image(H, a.sheets[l]); }
  function ready(H, clip) { var a = H.meta.anims[clip]; if (!a) return false; for (var l in a.sheets) if (!image(H, a.sheets[l])) return false; return true; }
  function frameAt(a, t) { return Math.floor(t * (a.fps || 8)) % a.frames; }                  /* by time: an idle, an attack */
  function frameByDistance(a, dist) { if (!a.stride) return 0; return Math.floor((dist / a.stride) * a.frames) % a.frames; }   /* by distance walked: the feet never slide */
  function draw(c, H, clip, dir, frame, x, y, layers) {   /* false when a sheet is not decoded yet: the caller draws a stand-in */
    var a = H.meta.anims[clip]; if (!a) return false; var fr = a.frame || H.meta.frame, an = a.anchor || H.meta.anchor, s = 1 / H.px, ok = true;
    (layers || H.meta.layers).forEach(function (l) {
      var f = a.sheets[l]; if (!f) return; var im = image(H, f); if (!im) { ok = false; return; }
      c.drawImage(im, frame * fr.w, dir * fr.h, fr.w, fr.h, x - an.x * s, y - an.y * s, fr.w * s, fr.h * s);
    });
    return ok;
  }
  function shadow(c, x, y, r) { c.save(); c.globalAlpha = 0.22; c.fillStyle = '#1a2440'; c.beginPath(); c.ellipse(x + r * 0.3, y + 2, r * 1.1, r * 0.45, 0, 0, Math.PI * 2); c.fill(); c.restore(); }   /* the cast shadow every figure and set piece gets (the sticker cure) */
  return { PX: PX, DIRS8: DIRS8, DIRS4: DIRS4, dirs: dirs, dirOf: dirOf, load: load, warm: warm, ready: ready, frameAt: frameAt, frameByDistance: frameByDistance, draw: draw, shadow: shadow };
})();
if (typeof module !== 'undefined') module.exports = Sheets;
