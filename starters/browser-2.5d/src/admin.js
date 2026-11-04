/* Admin: the board on Escape. Continue, restart, save to a file, load from a file, download the error log, the frame log and the
   settings (every key the browser keeps for the game, so a number tuned in an editor can be made the game's own), sound on and
   off, and the frame skip (draws nothing: measure a change against a near-empty frame). The release build hides everything but
   Continue, Restart, Save and Load (RELEASE.admin false). Admin.toggle(); Admin.draw(c, view); Admin.key(action); Admin.click(x, y). */
var Admin = (function () {
  var open = false, sel = 0, rows = [], hooks = {}, view = { w: 400, h: 250 };
  function setup(h, v) { hooks = h; view = v || view; }
  function list() {
    var r = [{ t: 'Continue', f: function () { open = false; } }, { t: 'Restart the game', f: hooks.restart, sure: true },
      { t: 'Save to a file', f: hooks.saveFile }, { t: 'Load from a file', f: hooks.loadFile }];
    if (hooks.admin) r.push({ t: 'Download the error log (' + (hooks.errCount ? hooks.errCount() : 0) + ')', f: hooks.errLog },
      { t: 'Download the frame log', f: hooks.frameLog }, { t: 'Download my settings', f: hooks.settings },
      { t: 'Sound: ' + (hooks.soundOn && hooks.soundOn() ? 'on' : 'off'), f: hooks.sound }, { t: 'Frame skip: ' + (hooks.skipOn && hooks.skipOn() ? 'on' : 'off'), f: hooks.skip });
    return r;
  }
  var armed = -1;
  function act(i) { var r = rows[i]; if (!r || !r.f) return; if (r.sure && armed !== i) { armed = i; return; } armed = -1; r.f(); }
  function toggle() { open = !open; sel = 0; armed = -1; }
  function key(action) { if (!open) return false; if (action === 'up') sel = (sel + rows.length - 1) % rows.length; else if (action === 'down') sel = (sel + 1) % rows.length; else if (action === 'use' || action === 'enter') act(sel); else if (action === 'menu') open = false; return true; }
  function rowAt(x, y) { var x0 = view.w / 2 - 90, y0 = 46; if (x < x0 || x > x0 + 180) return -1; var i = Math.floor((y - y0) / 18); return i >= 0 && i < rows.length ? i : -1; }
  function click(x, y) { if (!open) return false; var i = rowAt(x, y); if (i >= 0) { sel = i; act(i); } return true; }
  function draw(c, v) {
    if (!open) return; rows = list(); view = v;
    c.save(); c.fillStyle = 'rgba(14,12,10,0.72)'; c.fillRect(0, 0, v.w, v.h);
    var x0 = v.w / 2 - 90, y0 = 46, h = rows.length * 18 + 36;
    c.fillStyle = '#2b2219'; c.strokeStyle = '#c9a553'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x0 - 12, y0 - 28, 204, h, 6); c.fill(); c.stroke();
    c.fillStyle = '#ead08a'; c.font = 'bold 10px Georgia, serif'; c.textAlign = 'center'; c.fillText(hooks.title ? hooks.title() : 'Paused', v.w / 2, y0 - 12);
    c.font = '8px Georgia, serif'; c.textAlign = 'left';
    for (var i = 0; i < rows.length; i++) { var on = i === sel; c.fillStyle = on ? '#f6e2b8' : '#cdbb99'; c.fillText((on ? '> ' : '  ') + rows[i].t + (armed === i ? '  (again to confirm)' : ''), x0, y0 + i * 18 + 6); }
    c.fillStyle = '#8a7a5a'; c.font = '7px Georgia, serif'; c.textAlign = 'center'; c.fillText('Up and down, Enter or E; Escape closes', v.w / 2, y0 + rows.length * 18 + 2);
    c.restore();
  }
  return { setup: setup, toggle: toggle, key: key, click: click, draw: draw, isOpen: function () { return open; }, close: function () { open = false; } };
})();
if (typeof module !== 'undefined') module.exports = Admin;
