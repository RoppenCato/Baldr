/* Input: keys and the mouse, read through named actions (keyboard-first, the mouse only aims; Robin's rule in the Survival game).
   BIND is plain data: an action and the key codes that mean it. Input.held('left'), Input.pressed('use') (true for the one frame
   it went down), Input.mouse (logical units), Input.bind(canvas, toLogical). Nothing touches the window at load time, so it
   loads in Node too (a test calls Input.key('KeyA', true) itself). */
var Input = (function () {
  var BIND = {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    sprint: ['ShiftLeft', 'ShiftRight'], dash: ['Space'], use: ['KeyE'], swing: ['KeyJ'], guard: ['KeyK'],
    menu: ['Escape'], bag: ['Tab'], map: ['KeyM'], slot1: ['Digit1'], slot2: ['Digit2'], slot3: ['Digit3']
  };
  var down = {}, fresh = {}, mouse = { x: 0, y: 0, down: false, right: false }, byCode = {};
  for (var a in BIND) BIND[a].forEach(function (c) { byCode[c] = a; });
  function key(code, isDown) { var a = byCode[code]; if (!a) return false; if (isDown && !down[a]) fresh[a] = true; down[a] = !!isDown; return true; }
  function held(a) { return !!down[a]; }
  function pressed(a) { return !!fresh[a]; }
  function axis() { var x = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), y = (held('down') ? 1 : 0) - (held('up') ? 1 : 0), n = Math.hypot(x, y) || 1; return { x: x / n, y: y / n, moving: !!(x || y) }; }
  function endFrame() { fresh = {}; mouse.fresh = false; }
  function bind(cv, toLogical) {             /* the page's listeners; toLogical turns a mouse event into units */
    window.addEventListener('keydown', function (e) { if (key(e.code, true) && e.code !== 'F5' && e.code !== 'F12') e.preventDefault(); });
    window.addEventListener('keyup', function (e) { key(e.code, false); });
    window.addEventListener('blur', function () { down = {}; });                      // a key held while the window loses focus never comes up
    cv.addEventListener('mousemove', function (e) { var p = toLogical(e); mouse.x = p.x; mouse.y = p.y; });
    cv.addEventListener('mousedown', function (e) { var p = toLogical(e); mouse.x = p.x; mouse.y = p.y; if (e.button === 2) mouse.right = true; else { mouse.down = true; mouse.fresh = true; } e.preventDefault(); });
    window.addEventListener('mouseup', function (e) { if (e.button === 2) mouse.right = false; else mouse.down = false; });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  return { BIND: BIND, key: key, held: held, pressed: pressed, axis: axis, endFrame: endFrame, bind: bind, mouse: mouse, actionOf: function (code) { return byCode[code] || null; } };
})();
if (typeof module !== 'undefined') module.exports = Input;
