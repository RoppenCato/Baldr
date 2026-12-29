// Cuts sheets of whole frames (a row a facing, as a studio renders them) down to the pixels that hold something: the same picture in less
// memory, which is what a browser runs out of first (this starter's figures: 151 MB unpacked against 1269 as whole frames). The hidden browser does the painting, so there is nothing to install.
//   node tools/cut.js <dir> --name boar [--out <dir>] [--q 0.8]     <dir>/boar.json + its pictures -> <dir>-cut/ ; then: node tools/pack.js sheet <dir>-cut
// The numbers it writes: "rects" in src/sheets.js.
const fs = require('fs'), path = require('path'), { open, args } = require('./browser.js'), o = args(), dir = o._[0], TYPE = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
async function cut(url, w, h, cols, rows, q) {      /* runs in the page */
  const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), at = [], rects = []; c.width = w; c.height = h; let x = 0, y = 0, tall = 0, wide = 1;
  for (let i = 0; i < rows * cols; i++) {
    g.clearRect(0, 0, w, h); g.drawImage(im, i % cols * w, Math.floor(i / cols) * h, w, h, 0, 0, w, h); const p = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let k = 3, n = 0; k < p.length; k += 4, n++) if (p[k] > 8) { const a = n % w, b = (n - a) / w; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    if (x1 < 0) { rects.push(0, 0, 0, 0, 0, 0); continue; } x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); const cw = Math.min(w, x1 + 2) - x0, ch = Math.min(h, y1 + 2) - y0;
    if (x + cw > 1024 && x > 0) { x = 0; y += tall; tall = 0; } rects.push(x, y, cw, ch, x0, y0); at.push([i, x, y, cw, ch, x0, y0]); x += cw; tall = Math.max(tall, ch); wide = Math.max(wide, x);
  }
  const s = document.createElement('canvas'), d = s.getContext('2d'); s.width = wide; s.height = Math.max(1, y + tall); for (const [i, X, Y, W, H, a, b] of at) d.drawImage(im, i % cols * w + a, Math.floor(i / cols) * h + b, W, H, X, Y, W, H);
  return { rects, was: im.width * im.height, is: s.width * s.height, url: s.toDataURL('image/webp', q) };
}
(async () => {
  const json = dir && fs.readdirSync(dir).filter(f => f.endsWith('.json')), name = o.name || (json && json[0] || '').replace('.json', ''); if (!name) { console.log('usage: node tools/cut.js <dir> [--name N] [--out D] [--q 0.8]'); process.exit(1); }
  const m = JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8')), out = o.out || dir.replace(/[\\/]$/, '') + '-cut', rows = m.dirs && m.dirs.length || m.dirs || 8, b = await open({ size: '400x300', port: o.port, browser: o.browser }); let was = 0, is = 0, bad = 0; fs.mkdirSync(out, { recursive: true });
  try {
    for (const [clip, a] of Object.entries(m.anims)) for (const [layer, file] of Object.entries(a.sheets)) {
      if (a.rects && a.rects[layer]) { fs.copyFileSync(path.join(dir, file), path.join(out, file)); continue; }      /* cut already */
      const f = a.frame || m.frame, url = 'data:' + TYPE[path.extname(file).toLowerCase()] + ';base64,' + fs.readFileSync(path.join(dir, file)).toString('base64'), r = await b.ev('(' + cut + ')(' + [JSON.stringify(url), f.w, f.h, a.frames, rows, Number(o.q || 0.8)].join() + ')');
      a.sheets[layer] = clip + '_' + layer + '.webp'; (a.rects = a.rects || {})[layer] = r.rects; fs.writeFileSync(path.join(out, a.sheets[layer]), Buffer.from(r.url.split(',')[1], 'base64')); was += r.was; is += r.is;
    }
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(m)); console.log(name + ': ' + (was * 4 / 1048576).toFixed(0) + ' MB unpacked, now ' + (is * 4 / 1048576).toFixed(0) + ' -> ' + out);
  } catch (e) { bad = 1; console.log('!! ' + e.message); }
  console.log('browsers left running: ' + await b.close()); process.exit(bad);
})();
