/* Admin: the boards of choices. Escape opens the menu (go on, begin again, the save to and from a file, the logs, sound), H the test
   board (src/scenes.js) while RELEASE.admin is true. A board is sections of chips (Hud.chips), all seen at once: the mouse presses one,
   or the arrows go among them and E or Enter presses. What cannot be undone asks once more.
     Admin.setup({ sections: function (which) -> secs, act: function (id), title: function (which) }, view); Admin.toggle('menu' | 'test')
     Admin.key(action), Admin.click(x, y) -> true when the board took it; Admin.draw(c, view, mouse); Admin.isOpen() */
var Admin = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var Hud = need('Hud', './hud.js'), open = null, sel = 0, hits = [], hooks = {}, armed = null, wood = null, tip = '';
  function setup(h) { hooks = h; if (typeof Image !== 'undefined' && !wood) { wood = new Image(); wood.src = 'assets/ui/wood.webp'; } }
  function toggle(which) { open = open === which ? null : which || 'menu'; sel = 0; armed = null; hits = []; }
  function press(q) { if (!q) return; if (/^!/.test(q.id) && armed !== q.id) { armed = q.id; return; } armed = null; hooks.act(q.id.replace(/^!/, '')); }
  function near(dx, dy) { var a = hits[sel], best = -1, bd = 1e9; if (!a) return; hits.forEach(function (b, i) { var x = b.x + b.w / 2 - a.x - a.w / 2, y = b.y - a.y; if (i === sel || (dx && (x * dx <= 0 || Math.abs(y) > 4)) || (dy && y * dy <= 2)) return; var d = dx ? Math.abs(x) : Math.abs(y) * 6 + Math.abs(x); if (d < bd) { bd = d; best = i; } }); if (best >= 0) sel = best; }
  function key(action) { if (!open) return false; if (action === 'left') near(-1, 0); else if (action === 'right') near(1, 0); else if (action === 'up') near(0, -1); else if (action === 'down') near(0, 1); else if (action === 'use' || action === 'enter') press(hits[sel]); else if (action === 'menu' || (action === 'test' && open === 'test')) { open = null; armed = null; } return true; }
  function click(x, y) { if (!open) return false; hits.forEach(function (q, i) { if (x >= q.x && x <= q.x + q.w && y >= q.y && y < q.y + q.h) { sel = i; press(q); } }); return true; }
  function draw(c, v, mouse) {
    if (!open) return; var secs = hooks.sections(open), w = Math.min(430, v.w - 30), x = (v.w - w) / 2, m = Hud.chips(c, x + 14, 0, w - 28, secs, null, true), h = m.h + 46, y = Math.max(4, (v.h - h) / 2), q;
    c.save(); c.fillStyle = 'rgba(16,12,8,0.35)'; c.fillRect(0, 0, v.w, v.h); Hud.board(c, x, y, w, h, wood); Hud.text(c, hooks.title ? hooks.title(open) : '', v.w / 2, y + 17, 12.5, { align: 'center', bold: true, ink: '#f1d79a' });
    hits = Hud.chips(c, x + 14, y + 25, w - 28, secs, mouse).hits; tip = ''; hits.forEach(function (o) { if (o.over) tip = o.tip; }); q = hits[Math.min(sel, hits.length - 1)];
    if (q) { c.strokeStyle = '#f1d79a'; c.lineWidth = 0.8; c.beginPath(); c.roundRect(q.x - 0.8, q.y - 0.8, q.w + 1.6, q.h + 1.6, 3); c.stroke(); if (!tip) tip = q.tip; }
    Hud.text(c, armed ? 'Once more, and it is done' : tip, v.w / 2, y + h - 8, 8, { align: 'center', ink: armed ? '#ffb48a' : '#d9c396', edge: null }); c.restore();
  }
  return { setup: setup, toggle: toggle, key: key, click: click, draw: draw, isOpen: function () { return open; }, close: function () { open = null; armed = null; } };
})();
if (typeof module !== 'undefined') module.exports = Admin;
