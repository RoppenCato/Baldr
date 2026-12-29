/* Level: a level is a drawn map, rows of text, each mark a square of 16 units (the hero is one and a half high, and jumps two up and
   three across). By hand in data/game.json, or laid by Level.fromSeed(seed, length), which draws such a map too: print it
   (node tools/level.mjs --seed 7), change it by hand, keep it.
     #  ground, solid          =  a ledge: up through it, down onto it, down and jump drops him off it
     / \  a slope: a run of them in one row climbs that row, so // is gentler than /       H  a ladder      ^  spikes
     @  the start    !  the way out    *  a thing to take    +  a heart    1 to 9  a foe, by its row in `foes`    . or space  air
   Level.read(rows, how many kinds of foes) gives { stage, faults }: each fault is a sentence that says where and what. Loads in Node. */
var Level = (function () {
  function need(name, file) { return (typeof module !== 'undefined' && typeof require === 'function') ? require(file) : window[name]; }
  const Stage = need('Stage', './stage.js'), Q = Stage.SQUARE, LEAST = 16;     /* a stage is at least a screen high */

  function read(map, kinds) {
    const faults = [], rows = (map || []).map((r) => String(r).replace(/\s+$/, '')), wide = Math.max(1, ...rows.map((r) => r.length));
    if (!rows.length) return { stage: null, faults: ['the map has no rows'] };
    const say = (r, c, s) => faults.push('row ' + (r + 1) + ', column ' + (c + 1) + ': ' + s);
    const pad = Math.max(0, LEAST - rows.length - 2), cells = [];
    for (let i = 0; i < pad; i++) cells.push('.'.repeat(wide).split(''));
    rows.forEach((r) => cells.push(r.padEnd(wide, '.').replace(/ /g, '.').split('')));
    const last = cells[cells.length - 1].map((c) => (c === '#' ? '#' : '.')); cells.push(last.slice(), last.slice());   /* the ground goes on below the picture */

    const st = { cols: wide, rows: cells.length, w: wide * Q, h: cells.length * Q, cells: cells, holds: [], ladders: [], spikes: [], marks: [], things: [], start: null, out: null, slopes: [], pad: pad };
    const at = (r, c) => (r < 0 || r >= st.rows || c < 0 || c >= wide ? '.' : cells[r][c]), row = (r) => r - pad;
    for (let r = 0; r < st.rows; r++) {
      for (let c = 0; c < wide; c++) {
        const m = cells[r][c]; if (m === '.' || m === '#' || m === '=' || m === 'H') continue;
        const x = (c + 0.5) * Q, y = (r + 1) * Q, open = () => { cells[r][c] = at(r, c - 1) === '=' && at(r, c + 1) === '=' ? '=' : '.'; };
        const stands = () => '#=/\\H'.includes(at(r + 1, c)) && at(r + 1, c) !== '.';
        if (m === '@') { if (st.start) say(row(r), c, 'a second start (@); the first one counts'); else { st.start = { x: x, y: y }; if (!stands()) say(row(r), c, 'the start (@) has no ground right under it'); } open(); }
        else if (m === '!') { if (st.out) say(row(r), c, 'a second way out (!); the first one counts'); else { st.out = { x: x, y: y }; if (!stands()) say(row(r), c, 'the way out (!) has no ground right under it'); } open(); }
        else if (m === '*' || m === '+') { st.things.push({ kind: m === '*' ? 'thing' : 'heart', x: x, y: y - 6 }); open(); }
        else if (m >= '1' && m <= '9') { if (kinds !== undefined && +m > kinds) say(row(r), c, 'foe ' + m + ', but `foes` has only ' + kinds + (kinds === 1 ? ' row' : ' rows')); else st.marks.push({ kind: +m - 1, x: x, y: y }); open(); }
        else if (m === '^') { if (at(r + 1, c) !== '#' && at(r + 1, c) !== '=') say(row(r), c, 'spikes (^) hang in the air: they need # or = right under them'); st.spikes.push({ x1: c * Q, x2: (c + 1) * Q, y: y }); cells[r][c] = '^'; }
        else if (m === '/' || m === '\\') { if (at(r + 1, c) !== '#') say(row(r), c, 'a slope (' + m + ') needs ground (#) right under it'); }
        else { say(row(r), c, '"' + m + '" is no mark of a map (there are # = / \\ H ^ @ ! * + 1 to 9 and . for air)'); cells[r][c] = '.'; }
      }
    }

    /* the lines to stand on */
    for (let r = 0; r < st.rows; r++) {
      for (let c = 0; c < wide; c++) {
        const m = cells[r][c];
        if (top(r, c) && !top(r, c - 1)) { let e = c; while (top(r, e + 1)) e++; hold(c, r, e, r, { floor: true }); }
        if (m === '=' && at(r, c - 1) !== '=') { let e = c; while (at(r, e + 1) === '=') e++; hold(c, r, e, r, { ledge: true }); }
        if ((m === '/' || m === '\\') && at(r, c - 1) !== m) {
          let e = c; while (at(r, e + 1) === m) e++;
          const h = { x1: c * Q, x2: (e + 1) * Q, y1: (m === '/' ? r + 1 : r) * Q, y2: (m === '/' ? r : r + 1) * Q, slope: true }; st.holds.push(h); st.slopes.push(h);
          const c2 = m === '/' ? e + 1 : c - 1; if (!top(r, c2) && !(m === '/' ? at(r - 1, c2) === '/' : at(r - 1, c2) === '\\')) say(row(r), m === '/' ? e : c, 'the high end of this slope meets no ground');
        }
        if (m === 'H' && at(r - 1, c) !== 'H') {
          let e = r; while (at(e + 1, c) === 'H') e++;
          const l = { x: (c + 0.5) * Q, y1: r * Q, y2: (e + 1) * Q }; st.ladders.push(l);
          if (at(r - 1, c) !== '#') st.holds.push({ x1: c * Q, x2: (c + 1) * Q, y1: r * Q, y2: r * Q, ledge: true, ladder: true });
          if (!'#='.includes(at(e + 1, c))) say(row(e), c, 'the foot of this ladder (H) stands on nothing');
          if (!top(r, c - 1) && !top(r, c + 1) && at(r, c - 1) !== '=' && at(r, c + 1) !== '=') say(row(r), c, 'the top of this ladder (H) leads nowhere: ground or a ledge must begin beside its highest square');
        }
      }
    }
    function top(r, c) { return at(r, c) === '#' && at(r - 1, c) !== '#' && !'/\\'.includes(at(r - 1, c)); }
    function hold(c1, r1, c2, r2, more) { st.holds.push(Object.assign({ x1: c1 * Q, x2: (c2 + 1) * Q, y1: r1 * Q, y2: r2 * Q }, more)); }

    if (!st.start) { faults.push('the map has no start: put an @ where he begins'); const f = st.holds[0]; st.start = f ? { x: f.x1 + 8, y: f.y1 } : { x: 8, y: 0 }; }
    if (!st.holds.length) faults.push('there is nothing to stand on: no # and no =');
    for (const q of [st.start].concat(st.out ? [st.out] : [])) if (Stage.solid(st, q.x, q.y - 3)) faults.push('the ' + (q === st.start ? 'start (@)' : 'way out (!)') + ' lies inside the ground');
    return { stage: st, faults: faults };
  }

  /* A map from a seed: pieces side by side, each one a small question (a gap, a climb, ledges in three rows, spikes), harder to the right.
     length: how many squares long (150 is a minute or two). many: how many kinds of foes there are to put in; things: how many to take. */
  function fromSeed(seed, length, many, things) {
    const R = Stage.rng(seed * 7919 + 13), H = 15, L = Math.max(60, Math.min(600, Math.round(length || 150))), g = Array.from({ length: H }, () => Array(L).fill('.'));
    let x = 0, y = 11, lastPiece = '', places = [];                       /* y: the row whose top he walks on */
    const int = (a, b) => a + Math.floor(R() * (b - a + 1)), put = (r, c, m) => { if (r >= 0 && r < H && c >= 0 && c < L) g[r][c] = m; };
    const ground = (n) => { for (let i = 0; i < n; i++, x++) for (let r = y; r < H; r++) put(r, x, '#'); };
    const ledge = (r, c, n) => { for (let i = 0; i < n; i++) put(r, c + i, '='); places.push({ r: r - 1, c: c + Math.floor(n / 2), high: y - r }); };
    const foe = (r, c, hard) => { if (many) { const k = Math.min(many, 1 + Math.floor(R() * Math.min(many, 1 + hard * many))); put(r, c, String(k)); } };
    const PIECES = {
      plain: (d) => { const n = int(6, 10); foe(y - 1, x + int(3, n - 2), d); ground(n); },
      gap: () => { const n = R() < 0.5 ? 2 : 3; if (R() < 0.6) places.push({ r: y - 3, c: x + 1, high: 1 }); x += n; ground(int(3, 5)); },
      wideGap: () => { const up = int(0, 1); ledge(y - up, x + 3 - up, 3 + up); x += 9; ground(4); },
      step: () => { const up = y > 9 && (R() < 0.6 || y >= 12) ? -1 : 1; if (y + up > 12) return; y += up; ground(int(4, 6)); },
      hill: (d) => { const n = int(1, 2), wide2 = int(5, 8); ground(1); for (let i = 0; i < n; i++) { put(y - 1, x, '/'); put(y - 1, x + 1, '/'); ground(2); y--; } foe(y - 1, x + 3, d); places.push({ r: y - 1, c: x + 1, high: 0 }); ground(wide2); for (let i = 0; i < n; i++) { y++; put(y - 1, x, '\\'); put(y - 1, x + 1, '\\'); ground(2); } ground(1); },
      rows: (d) => { const n = int(4, 6); ledge(y - 2, x + 2, n); if (R() < 0.8) { ledge(y - 4, x + 2 + n, int(4, 5)); foe(y - 5, x + 4 + n, d); if (R() < 0.45 + d * 0.3) ledge(y - 6, x + 3, n - 1); } foe(y - 1, x + int(4, 9), d); ground(int(13, 15)); },
      spikes: () => { ground(4); const n = int(1, 2); for (let i = 0; i < n; i++) put(y - 1, x + i, '^'); if (R() < 0.7) places.push({ r: y - 3, c: x, high: 1 }); ground(n); ground(4); },
      cliff: (d) => { const up = int(3, 4); if (y - up < 5) return; ground(4); for (let r = y - up; r < y; r++) put(r, x, 'H'); ground(1); y -= up; foe(y - 1, x + 5, d); places.push({ r: y - 1, c: x + 7, high: 2 }); ground(int(8, 10)); y += int(2, up); y = Math.min(12, y); ground(4); }
    };
    const easy = ['plain', 'gap', 'step', 'rows', 'hill'], all = easy.concat(['spikes', 'cliff', 'wideGap', 'rows', 'gap']);
    put(y - 1, 2, '@'); ground(9);
    while (x < L - 26) { const d = x / L, from = d < 0.3 ? easy : all; let p; do p = from[Math.floor(R() * from.length)]; while (p === lastPiece); lastPiece = p; PIECES[p](d); }
    ground(Math.max(8, L - x)); put(y - 1, L - 4, '!');
    /* what there is to take lies where one must go a little out of the way: the high places first */
    const free = places.filter((q) => q.c < L - 8 && q.r > 0 && g[q.r][q.c] === '.'), want = things === undefined ? 8 : things, taken = [];
    for (const q of free.slice().sort((a, b) => b.high - a.high || a.c - b.c)) if (taken.length < want && !taken.some((t) => Math.abs(t.c - q.c) < 3 && Math.abs(t.r - q.r) < 3)) taken.push(q);
    for (let c = 14; taken.length < want && c < L - 8; c += 7) { let r = 0; while (r < H && !'#='.includes(g[r][c])) r++; if (r < H && r > 0 && g[r - 1][c] === '.') taken.push({ r: r - 1, c: c }); }
    taken.forEach((q) => put(q.r, q.c, '*'));
    for (const c0 of [Math.floor(L * 0.45), Math.floor(L * 0.78)]) for (let c = c0; c < c0 + 12; c++) { let r = 0; while (r < H && !'#='.includes(g[r][c])) r++; if (r < H && g[r - 1][c] === '.') { put(r - 1, c, '+'); break; } }
    const first = g.findIndex((r) => r.some((c) => c !== '.')); return g.slice(Math.max(0, first - 1)).map((r) => r.join('').replace(/\.+$/, ''));
  }
  return { read: read, fromSeed: fromSeed };
})();
if (typeof module !== 'undefined') module.exports = Level;
