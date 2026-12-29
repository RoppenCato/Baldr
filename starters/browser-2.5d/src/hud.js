/* Hud: what is written over the picture: few words, carved oak and cream letters. Hud.text and Hud.board are what every board is made of;
   Hud.chips(c, x, y, w, secs, mouse, dry) is one board of choices, all seen at once and pressed at once, never rows to step through:
   secs: [{ head, rows: [{ label, chips: [{ id, t, on, tip, plain }] }] }] (plain: words only) -> { hits: [{ x, y, w, h, id, tip, over }], h }. From Skargard's chipBoard. */
var Hud = (function () {
  var FACE = 'Alegreya, Georgia, serif', notes = [], big = null, api = {};
  function text(c, s, x, y, size, o) { o = o || {}; c.save(); c.font = (o.bold ? '700 ' : '500 ') + size + 'px ' + FACE; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; c.lineJoin = 'round'; if (o.alpha != null) c.globalAlpha *= o.alpha; if (o.edge !== null) { c.strokeStyle = o.edge || 'rgba(24,14,8,0.8)'; c.lineWidth = Math.max(1.4, size * 0.2); c.strokeText(s, x, y); } c.fillStyle = o.ink || '#f7e9c8'; c.fillText(s, x, y); var w = c.measureText(s).width; c.restore(); return w; }
  function board(c, x, y, w, h, wood) { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 5); c.fillStyle = '#3b2616'; c.fill(); if (wood && wood.complete && wood.naturalWidth) { c.save(); c.clip(); for (var a = 0; a < w; a += 80) for (var b = 0; b < h; b += 80) c.drawImage(wood, x + a, y + b, 80, 80); c.restore(); } c.lineWidth = 1.6; c.strokeStyle = '#24140a'; c.stroke(); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 4); c.lineWidth = 0.6; c.strokeStyle = 'rgba(222,180,104,0.65)'; c.stroke(); c.restore(); }
  function bar(c, x, y, w, h, k, col) { c.save(); c.beginPath(); c.roundRect(x - 1.2, y - 1.2, w + 2.4, h + 2.4, h / 2 + 1); c.fillStyle = 'rgba(28,16,9,0.85)'; c.fill(); if (k > 0.004) { c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.clip(); c.fillStyle = col; c.fillRect(x, y, w * k, h); c.fillStyle = 'rgba(255,240,210,0.22)'; c.fillRect(x, y, w * k, h * 0.4); } c.restore(); }
  function chips(c, x0, y0, w0, secs, mouse, dry) {
    var hits = [], y = y0, lw = 48, fh = 7.4, ch = 12, gap = 2.6; c.save(); c.textBaseline = 'middle';
    secs.forEach(function (sx) {
      if (!dry) { text(c, sx.head, x0, y + 6, 8.4, { bold: true, ink: '#e8c27a', base: 'middle', edge: null }); c.font = '700 8.4px ' + FACE; var hw = c.measureText(sx.head).width; c.fillStyle = 'rgba(232,194,122,0.3)'; c.fillRect(x0 + hw + 5, y + 6, Math.max(0, w0 - hw - 5), 0.6); } y += 13;
      sx.rows.forEach(function (r) {
        var lx = x0 + lw; if (!dry) text(c, r.label || '', x0 + 2, y + ch / 2, fh - 0.4, { base: 'middle', alpha: 0.75, edge: null }); c.font = '500 ' + fh + 'px ' + FACE;
        r.chips.forEach(function (q) { var tw = c.measureText(q.t).width + 9; if (lx + tw > x0 + w0 && lx > x0 + lw) { lx = x0 + lw; y += ch + gap; } var over = !!mouse && mouse.x >= lx && mouse.x <= lx + tw && mouse.y >= y && mouse.y < y + ch;
          if (q.plain) { if (!dry) text(c, q.t, lx, y + ch / 2 + 0.4, fh, { base: 'middle', edge: null }); lx += tw + gap; return; }
          if (!dry) { c.beginPath(); c.roundRect(lx, y, tw, ch, 2.5); c.fillStyle = q.on ? 'rgba(104,146,66,0.85)' : over ? 'rgba(255,226,170,0.3)' : 'rgba(20,10,4,0.5)'; c.fill(); if (q.on) { c.strokeStyle = '#d5edaa'; c.lineWidth = 0.5; c.stroke(); } text(c, q.t, lx + tw / 2, y + ch / 2 + 0.4, fh, { align: 'center', base: 'middle', ink: q.on ? '#fff' : '#f6e2b8', edge: null }); }
          hits.push({ x: lx, y: y, w: tw, h: ch, id: q.id, name: (r.label ? r.label + ': ' : '') + q.t, tip: q.tip || '', over: over }); lx += tw + gap; });
        y += ch + gap;
      }); y += 4;
    });
    c.restore(); return { hits: hits, h: y - y0 };
  }
  function note(s) { notes.push({ s: s, t: 0 }); if (notes.length > 4) notes.shift(); }
  function title(s, sub) { big = { s: s, sub: sub || '', t: 0 }; }
  function tick(dt) { notes.forEach(function (n) { n.t += dt; }); notes = notes.filter(function (n) { return n.t < 3.4; }); if (big && (big.t += dt) > 5.5) big = null; }
  function prompt(c, x, y, key, say) { c.save(); c.font = '500 9px ' + FACE; var w = c.measureText(say).width, all = w + 19, l = x - all / 2; c.beginPath(); c.roundRect(l, y - 7, all, 14, 4); c.fillStyle = 'rgba(28,16,9,0.78)'; c.fill(); c.beginPath(); c.roundRect(l + 2, y - 5, 10, 10, 2.5); c.fillStyle = '#f1dcae'; c.fill(); c.restore(); text(c, key, l + 7, y + 0.6, 7.6, { align: 'center', base: 'middle', bold: true, ink: '#3a2413', edge: null }); text(c, say, l + 15, y + 0.6, 9, { base: 'middle', edge: null }); }
  function draw(c, v, s) {                    /* s: { hero, bag: [[name, n]], goal: [say, how], clock, prompt } */
    var y; bar(c, 12, v.h - 16, 92, 5.5, s.hero.hp / s.hero.max, s.hero.hp / s.hero.max > 0.35 ? '#b8452f' : '#d9341f'); y = v.h - 24; s.bag.forEach(function (b) { if (!b[1]) return; text(c, b[1] + ' ' + b[0], 12, y, 9.5); y -= 11.5; });
    if (s.goal && s.goal[0] && !big) { text(c, s.goal[0], v.w - 12, 100, 10.5, { align: 'right', bold: true }); if (s.goal[1]) text(c, s.goal[1], v.w - 12, 112, 9.5, { align: 'right', ink: '#ecd08c' }); }
    notes.forEach(function (n, i) { text(c, n.s, v.w / 2, v.h - 30 - (notes.length - 1 - i) * 13, 10.5, { align: 'center', alpha: Math.min(1, n.t * 8, (3.4 - n.t) * 2.5) }); });
    if (big) { var a = Math.min(1, big.t * 1.6, (5.5 - big.t) * 1.2); text(c, big.s, v.w / 2, v.h * 0.15, 25, { align: 'center', bold: true, alpha: a }); if (big.sub) wrap(c, big.sub, v.w / 2, v.h * 0.15 + 17, 10.5, Math.min(290, v.w - 160), a); }
  }
  function wrap(c, s, x, y, size, w, a) { c.font = '500 ' + size + 'px ' + FACE; var line = ''; s.split(' ').forEach(function (q) { if (line && c.measureText(line + ' ' + q).width > w) { text(c, line, x, y, size, { align: 'center', alpha: a }); y += size * 1.3; line = q; } else line = line ? line + ' ' + q : q; }); if (line) text(c, line, x, y, size, { align: 'center', alpha: a }); }
  api = { text: text, board: board, bar: bar, chips: chips, note: note, title: title, tick: tick, prompt: prompt, draw: draw, clear: function () { notes = []; big = null; } };
  return api;
})();
if (typeof module !== 'undefined') module.exports = Hud;
