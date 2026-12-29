/* Input: keys and the mouse, read through named actions (keyboard first; the mouse points and strikes too). BIND is plain data: an action and
   the codes that mean it (Mouse0 the left button, Mouse2 the right). Input.held('left'); Input.pressed('use'): true for the one step after it
   went down, also when the press came and went between two steps; Input.mouse (units of the picture); Input.bind(canvas, toLogical).
   Nothing touches the window at load time, so it loads in Node too (a test calls Input.key('KeyA', true) itself). */
var Input = (function () {
  var BIND = {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    sprint: ['ShiftLeft', 'ShiftRight'], dodge: ['Space'], use: ['KeyE'], strike: ['KeyJ', 'Mouse0'], guard: ['KeyK', 'Mouse2'],
    menu: ['Escape'], enter: ['Enter'], map: ['KeyM'], test: ['KeyH']
  };
  var down = {}, fresh = {}, mouse = { x: 0, y: 0, down: false, right: false, fresh: false, used: false }, byCode = {};
  for (var a in BIND) BIND[a].forEach(function (c) { byCode[c] = a; });
  function key(code, isDown) { var a = byCode[code]; if (!a) return false; if (isDown && !down[a]) fresh[a] = true; down[a] = !!isDown; return true; }
  function held(a) { return !!down[a]; }
  function pressed(a) { return !!fresh[a]; }
  function axis() { var x = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), y = (held('down') ? 1 : 0) - (held('up') ? 1 : 0), n = Math.hypot(x, y) || 1; return { x: x / n, y: y / n, moving: !!(x || y) }; }
  function endStep() { fresh = {}; mouse.fresh = false; }
  function clear() { down = {}; endStep(); }
  function bind(cv, toLogical) {             /* the page's listeners; toLogical turns a mouse event into units */
    function at(e) { var p = toLogical(e); mouse.x = p.x; mouse.y = p.y; }
    window.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey) return; if (key(e.code, true)) { e.preventDefault(); mouse.used = false; } });
    window.addEventListener('keyup', function (e) { key(e.code, false); });
    window.addEventListener('blur', function () { down = {}; });                      /* a key held while the window loses focus never comes up */
    window.addEventListener('mousemove', at);
    cv.addEventListener('mousedown', function (e) { at(e); key('Mouse' + e.button, true); if (e.button === 0) { mouse.down = true; mouse.fresh = true; } mouse.used = true; e.preventDefault(); });
    window.addEventListener('mouseup', function (e) { key('Mouse' + e.button, false); if (e.button === 0) mouse.down = false; });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  return { BIND: BIND, key: key, held: held, pressed: pressed, axis: axis, endStep: endStep, clear: clear, bind: bind, mouse: mouse, actionOf: function (code) { return byCode[code] || null; } };
})();
if (typeof module !== 'undefined') module.exports = Input;
