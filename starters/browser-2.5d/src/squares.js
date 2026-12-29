/* Squares: the world cut into squares, so a question about a place asks only what stands near it, never every thing there is (the
   Survival game: 13,000 pieces looked at each frame, 4 ms of a 16 ms frame, until it asked by squares).
     var S = Squares.make(96); Squares.add(S, thing); Squares.move(S, thing) after it moved; Squares.remove(S, thing);
     Squares.each(S, x0, y0, x1, y1, fn)      every thing whose foot is in a square the box touches
   A thing that reaches far from its foot (a tall tree, a great shadow) is asked for with a wider box. Loads in Node. */
var Squares = (function () {
  function make(size) { return { size: size, at: {} }; }
  function key(S, o) { return Math.floor(o.x / S.size) + ',' + Math.floor(o.y / S.size); }
  function add(S, o) { var k = key(S, o); o.sq = k; (S.at[k] || (S.at[k] = [])).push(o); return o; }
  function remove(S, o) { var l = S.at[o.sq], i = l ? l.indexOf(o) : -1; if (i >= 0) { l[i] = l[l.length - 1]; l.pop(); } o.sq = null; }
  function move(S, o) { if (key(S, o) !== o.sq) { remove(S, o); add(S, o); } }
  function each(S, x0, y0, x1, y1, fn) {
    var a = Math.floor(x0 / S.size), b = Math.floor(x1 / S.size), p = Math.floor(y0 / S.size), q = Math.floor(y1 / S.size), i, j, k, l;
    for (j = p; j <= q; j++) for (i = a; i <= b; i++) { l = S.at[i + ',' + j]; if (l) for (k = l.length - 1; k >= 0; k--) fn(l[k]); }
  }
  return { make: make, add: add, remove: remove, move: move, each: each };
})();
if (typeof module !== 'undefined') module.exports = Squares;
