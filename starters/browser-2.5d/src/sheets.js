/* Sheets: figures drawn from the Art Director's sprite sheets by facing, clip and frame (studios/Art Director/docs/3d-to-sprites.md).
   A set is one script, assets/sheets/<name>.js (tools/pack.js sheet), that sets window.__SHEETS[name] = { meta, images: { file: path } }.
   meta: { px: picture points a unit, elev, frame: {w, h}, anchor: {x, y} the foot, dirs: 8 or 4 of them, layers: [...],
           anims: { clip: { frames, fps, sheets: { layer: file }, rects?: { layer: [...] }, stride?, contact?, frame?, anchor? } } }
   rects: every frame cut to its own pixels (tools/cut.js), six numbers a frame, facing by facing: x, y, w, h in the sheet, then
   its corner in the frame. Without them a sheet is whole frames, a row a facing: right, and several times the memory.
   A picture is fetched when first asked for, and a clip not drawn for a while is let go (trim): a hero of eight layers and eleven clips is
   200 MB decoded, a game with thirty kinds of figure far more than a browser gives. Until every layer of a clip is there nothing
   of it is drawn (ready), never half a man. Facings go clockwise from the one that looks at us: s, sw, w, nw, n, ne, e, se.
   Angles: 0 is east, PI / 2 south (down the picture). Loads in Node (no picture is asked for until something is drawn). */
var Sheets = (function () {
  var DIRS8 = ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se'], DIRS4 = ['s', 'w', 'n', 'e'], sets = {}, clock = 0;
  function table() { return (typeof window !== 'undefined' && window.__SHEETS) || {}; }
  function load(name) {                     /* the set's numbers and paths; nothing fetched yet */
    var set = table()[name]; if (!set) return null;
    return sets[name] || (sets[name] = make(name, set.meta, set.images));
  }
  function make(name, meta, paths) { return { name: name, meta: meta, paths: paths, px: meta.px || 3, img: {}, tint: {}, used: {} }; }
  function dirs(meta) { return meta.dirs === 4 || (meta.dirs && meta.dirs.length === 4) ? DIRS4 : DIRS8; }
  function dirOf(meta, face) { var n = dirs(meta).length, i = Math.round((face - Math.PI / 2) / (2 * Math.PI / n)); return ((i % n) + n) % n; }
  function picture(url, got, failed) {      /* a picture unpacked before anyone draws it: one that is only loaded is unpacked by the first drawImage, and that frame is 20 to 80 ms late */
    var im = new Image(), box = { im: im, pic: null }; im.src = url;
    if (im.decode && typeof createImageBitmap !== 'undefined') im.decode().then(function () { return createImageBitmap(im); }).then(function (b) { box.pic = b; box.im = null; if (got) got(); }, function () { if (failed) failed(); });
    return box;
  }
  function image(H, file) {
    var b = H.img[file] || (H.img[file] = picture(H.paths[file]));
    if (!b.pic && b.im && !b.im.decode && b.im.complete && b.im.naturalWidth) b.pic = b.im;      /* an old browser, or a test */
    return b.pic;
  }
  function layersOf(H, clip, layers) { var a = H.meta.anims[clip]; return (layers || H.meta.layers).filter(function (l) { return a.sheets[l]; }); }
  function ready(H, clip, layers) {         /* every layer asked for, and all of them there */
    var a = H.meta.anims[clip], ok = !!a; if (!a) return false;
    H.used[clip] = clock; layersOf(H, clip, layers).forEach(function (l) { if (!image(H, a.sheets[l])) ok = false; }); return ok;
  }
  function trim(H, after, keep) {           /* the clips not drawn for `after` seconds let go, but the ones in keep; how many pictures went */
    var n = 0, k; for (k in H.used) {
      if (clock - H.used[k] < after || (keep && keep.indexOf(k) >= 0)) continue;
      var s = H.meta.anims[k].sheets, l; for (l in s) if (H.img[s[l]]) { if (H.img[s[l]].pic && H.img[s[l]].pic.close) H.img[s[l]].pic.close(); delete H.img[s[l]]; n++; for (var t in H.tint) if (t.indexOf(s[l]) === 0) delete H.tint[t]; }
      delete H.used[k];
    }
    return n;
  }
  function weight(H) { var b = 0, f, p; for (f in H.img) if ((p = H.img[f].pic)) b += (p.naturalWidth || p.width) * (p.naturalHeight || p.height) * 4; for (f in H.tint) b += H.tint[f].width * H.tint[f].height * 4; return b; }
  function coloured(H, file, col) {         /* a whole sheet in another colour, made once: cloth is painted near white for this */
    var k = file + col, cv = H.tint[k], im, g; if (cv) return cv; im = H.img[file].pic;
    cv = document.createElement('canvas'); cv.width = im.naturalWidth || im.width; cv.height = im.naturalHeight || im.height; g = cv.getContext('2d'); g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
    return (H.tint[k] = cv);
  }
  function draw(c, H, clip, dir, frame, x, y, o) {   /* o: { layers, tint: { layer: colour }, size }. False, and nothing drawn, while a layer is missing */
    o = o || {}; if (!ready(H, clip, o.layers)) return false;
    var a = H.meta.anims[clip], fr = a.frame || H.meta.frame, an = a.anchor || H.meta.anchor, s = (o.size || 1) / H.px;
    layersOf(H, clip, o.layers).forEach(function (l) {
      var im = o.tint && o.tint[l] ? coloured(H, a.sheets[l], o.tint[l]) : H.img[a.sheets[l]].pic, r = a.rects && a.rects[l], i = (dir * a.frames + frame) * 6;
      if (!r) { c.drawImage(im, frame * fr.w, dir * fr.h, fr.w, fr.h, x - an.x * s, y - an.y * s, fr.w * s, fr.h * s); return; }
      if (r[i + 2]) c.drawImage(im, r[i], r[i + 1], r[i + 2], r[i + 3], x + (r[i + 4] - an.x) * s, y + (r[i + 5] - an.y) * s, r[i + 2] * s, r[i + 3] * s);
    });
    return true;
  }
  function warm(c, H, list, o) {              /* the clips one will need soon, one a call: fetched, coloured and handed to the card before they are wanted, so the first blow is no slow frame. Drawn a point large; draw something over it */
    if (!H || !list.length) return; if (!ready(H, list[0], o.layers)) return; draw(c, H, list.shift(), 0, 0, 1, 1, { layers: o.layers, tint: o.tint, size: 0.02 });
  }
  /* which frame: by time (an idle), by the ground covered (a walk: the feet never slide), or through a blow so that it lands when the rules say */
  function byTime(a, t) { return Math.floor(t * (a.fps || 8)) % a.frames; }
  function byDistance(a, dist) { return a.stride ? Math.floor(dist / a.stride * a.frames) % a.frames : 0; }
  function through(a, t, lands, all) {
    var n = a.contact != null ? a.contact : Math.floor(a.frames / 2), f = t < lands ? t / lands * n : n + (t - lands) / Math.max(0.001, all - lands) * (a.frames - n);
    return Math.max(0, Math.min(a.frames - 1, Math.floor(f)));
  }
  function paced(meta, dx, dy) { return Math.hypot(dx, dy / Math.sin((meta && meta.elev || 35) * Math.PI / 180)); }   /* the ground under a step: a picture taken from above shows a step north shorter, so its legs must be counted longer */
  return { load: load, make: make, picture: picture, dirs: dirs, dirOf: dirOf, ready: ready, trim: trim, weight: weight, draw: draw, warm: warm, byTime: byTime, byDistance: byDistance, through: through, paced: paced, DIRS8: DIRS8,
    tick: function (dt) { clock += dt; }, sets: sets };
})();
if (typeof module !== 'undefined') module.exports = Sheets;
