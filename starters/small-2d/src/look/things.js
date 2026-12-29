// The small things of the ideas: what falls, what is gathered, what is paired. Each is drawn in code, one unit from the middle to the edge, in any
// colour (`tint`). A name that is not here is drawn as its first letters on a token, and a file ("pics/egg.png", from the concept's own folder) as
// itself. To add one: a line in SHAPES with its own colour and its drawing: S(path, colour) is a shape with light and shade, l() a line, d() a dot.
import { TAU } from '../base/ease.js';
import { kept, path, put, shine, solid } from './ink.js';
import { bright, isColour } from './colour.js';

const P = (d) => new Path2D(d);
const circle = (x, y, r, ry = r, a = 0) => path((p) => p.ellipse(x, y, r, ry, a, 0, TAU));
const poly = (...n) => path((p) => { p.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) p.lineTo(n[i], n[i + 1]); p.closePath(); });
const starPath = (n, inner, r = 1, turn = 0) => path((p) => { for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + turn + (i * Math.PI) / n, k = i % 2 ? inner : r; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } p.closePath(); });
const box = (x, y, w, h, r = 0.08) => path((p) => p.roundRect(x, y, w, h, r));
const LEAF = '#6fae4a', STEM = '#6b4a2f', STEEL = '#cfd6de', GOLD = '#f6c343', WOOD = '#9a6b40';

export const SHAPES = {
  // to eat
  apple: ['#e2483d', (g, c) => { g.l('M0 -.55 Q.05 -.85 .22 -1', STEM, 0.13); g.S(P('M.12 -.72 Q.42 -1.1 .8 -.84 Q.5 -.5 .12 -.72Z'), LEAF); g.S(P('M0 -.52 C.35 -.82 .95 -.62 .92 0 C.9 .6 .5 .98 .2 .92 Q0 .84 -.2 .92 C-.5 .98 -.9 .6 -.92 0 C-.95 -.62 -.35 -.82 0 -.52Z'), c); g.shine(-0.45, -0.25, 0.17); }],
  pear: ['#c6cf4e', (g, c) => { g.l('M0 -.8 Q.02 -1 .16 -1.08', STEM, 0.12); g.S(P('M0 -.86 C.36 -.86 .36 -.4 .46 -.16 C.62 .1 .82 .24 .76 .56 C.7 .92 .34 1 0 1 C-.34 1 -.7 .92 -.76 .56 C-.82 .24 -.62 .1 -.46 -.16 C-.36 -.4 -.36 -.86 0 -.86Z'), c); g.shine(-0.34, 0.3, 0.16); }],
  berry: ['#b02a5b', (g, c) => { g.l('M-.4 .1 Q-.2 -.7 .3 -.95 M.45 .2 Q.4 -.6 .3 -.95', STEM, 0.1); g.S(P('M.3 -.95 Q.75 -1.15 .98 -.75 Q.6 -.55 .3 -.95Z'), LEAF); g.S(circle(-0.42, 0.42, 0.52), c); g.S(circle(0.46, 0.5, 0.48), c); g.shine(-0.6, 0.22, 0.13); g.shine(0.3, 0.32, 0.12); }],
  mushroom: ['#d9483b', (g, c) => { g.S(P('M-.3 0 Q-.26 .5 -.4 .84 Q0 1.08 .4 .84 Q.26 .5 .3 0Z'), '#f4e6cd'); g.S(P('M-1 .08 C-1 -.66 -.5 -.95 0 -.95 C.5 -.95 1 -.66 1 .08 Q0 .34 -1 .08Z'), c); for (const [x, y, r] of [[-0.45, -0.35, 0.16], [0.12, -0.6, 0.15], [0.52, -0.2, 0.17], [-0.05, -0.1, 0.1]]) g.d(x, y, r, '#fff6e6'); }],
  carrot: ['#ee8130', (g, c) => { g.S(P('M-.1 -.5 Q-.6 -1.05 -.25 -1.05 Q-.02 -1 0 -.6 Q.05 -1.15 .35 -1.05 Q.55 -.95 .1 -.5Z'), LEAF); g.S(P('M-.42 -.5 Q0 -.72 .42 -.5 Q.4 .35 .04 1 Q-.36 .4 -.42 -.5Z'), c); g.l('M-.3 -.12 L-.05 -.08 M.28 .1 L.08 .16 M-.18 .34 L0 .38', g.L.shade(c, 0.4), 0.07); }],
  egg: ['#f3e3cb', (g, c) => { g.S(P('M0 -.95 C.5 -.95 .76 -.2 .76 .26 C.76 .72 .42 .96 0 .96 C-.42 .96 -.76 .72 -.76 .26 C-.76 -.2 -.5 -.95 0 -.95Z'), c); g.shine(-0.3, -0.35, 0.17); for (const [x, y, r] of [[0.3, -0.2, 0.06], [0.1, 0.4, 0.07], [-0.25, 0.25, 0.05]]) g.d(x, y, r, g.L.shade(c, 0.35)); }],
  bread: ['#cf8f49', (g, c) => { g.S(P('M-.95 .1 C-1 -.6 -.4 -.7 0 -.7 C.4 -.7 1 -.6 .95 .1 Q.98 .62 .7 .64 L-.7 .64 Q-.98 .62 -.95 .1Z'), c); g.l('M-.5 -.4 L-.3 0 M-.05 -.5 L.12 -.06 M.4 -.44 L.56 -.04', g.L.glow(c, 0.6), 0.12); }],
  cheese: ['#f3c64a', (g, c) => { g.S(P('M-.95 .1 L.6 -.62 Q.98 -.5 .95 .1Z'), g.L.glow(c, 0.25)); g.S(P('M-.95 .1 L.95 .1 L.95 .7 L-.95 .7Z'), c); for (const [x, y, r] of [[-0.45, 0.42, 0.13], [0.15, 0.32, 0.1], [0.58, 0.48, 0.14]]) g.d(x, y, r, g.L.shade(c, 0.42)); }],
  fish: ['#5aa7c9', (g, c) => { g.S(P('M.4 0 L1 -.52 Q.86 0 1 .52Z'), c); g.S(P('M-1 .04 C-.7 -.6 .1 -.72 .6 0 C.1 .72 -.7 .64 -1 .04Z'), c); g.l('M-.42 -.34 Q-.24 .02 -.42 .4', g.L.shade(c, 0.4), 0.08); g.d(-0.66, -0.1, 0.12, '#ffffff'); g.d(-0.68, -0.1, 0.065, g.L.ink); g.l('M0 -.12 Q.1 0 0 .14 M.24 -.1 Q.32 0 .24 .1', g.L.shade(c, 0.3), 0.06); }],
  honey: ['#eda52e', (g, c) => { g.S(box(-0.7, -0.5, 1.4, 1.42, 0.36), c); g.S(box(-0.62, -0.92, 1.24, 0.42, 0.12), '#efe0c0'); g.S(box(-0.44, -0.06, 0.88, 0.54, 0.1), '#fff3d6', { shade: 0.1 }); g.d(0, 0.2, 0.14, c); }],
  // that grows
  leaf: ['#7fb548', (g, c) => { g.S(P('M-.8 .85 C-1 -.1 -.2 -.95 .92 -.92 C1 .2 .3 1 -.8 .85Z'), c); g.l('M-.95 1 Q-.2 .2 .6 -.62 M-.32 .42 L-.42 -.1 M-.02 .1 L.5 .16', g.L.shade(c, 0.42), 0.08); }],
  flower: ['#f0719a', (g, c) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.S(circle(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.4), c); } g.S(circle(0, 0, 0.34), GOLD); }],
  acorn: ['#c48a4a', (g, c) => { g.l('M0 -.7 Q0 -.9 .12 -1', STEM, 0.14); g.S(P('M-.6 -.2 Q-.6 .56 0 1 Q.6 .56 .6 -.2Z'), c); g.S(P('M-.76 -.12 Q-.78 -.76 0 -.78 Q.78 -.76 .76 -.12 Q0 .1 -.76 -.12Z'), '#7d5a38'); g.shine(-0.28, 0.2, 0.12); }],
  sheaf: ['#e8bb4c', (g, c) => { for (const [a, x] of [[-0.42, -0.5], [0.42, 0.5], [-0.2, -0.26], [0.2, 0.26], [0, 0]]) g.S(P(`M${x * 0.5 - 0.1} .9 L${x + a * 0.6 - 0.12} -.5 Q${x + a * 0.9} -1.05 ${x + a * 0.6 + 0.12} -.5 L${x * 0.5 + 0.1} .9Z`), c); g.S(box(-0.46, 0.12, 0.92, 0.24, 0.1), '#b9583c'); }],
  // that shines
  star: ['#ffcf3f', (g, c) => { g.S(starPath(5, 0.5), c); g.shine(-0.24, -0.22, 0.13); }],
  heart: ['#ef4f63', (g, c) => { g.S(P('M0 .92 C-1.3 .02 -.98 -.9 -.42 -.86 Q-.1 -.84 0 -.5 Q.1 -.84 .42 -.86 C.98 -.9 1.3 .02 0 .92Z'), c); g.shine(-0.48, -0.44, 0.17); }],
  gem: ['#37b3c8', (g, c) => { g.S(poly(-0.55, -0.72, 0.55, -0.72, 0.98, -0.16, 0, 0.95, -0.98, -0.16), c); g.f(poly(-0.55, -0.72, 0, -0.16, -0.98, -0.16), g.L.glow(c, 0.65)); g.f(poly(0, -0.16, 0.98, -0.16, 0, 0.95), g.L.shade(c, 0.3)); g.l('M-.98 -.16 L.98 -.16 M-.55 -.72 L0 -.16 L.55 -.72 M0 -.16 L0 .95', g.L.shade(c, 0.5), 0.06); }],
  crystal: ['#a679e0', (g, c) => { g.S(poly(-0.62, 0.86, -0.9, 0.1, -0.62, -0.3, -0.3, 0.86), c); g.S(poly(0.3, 0.86, 0.52, -0.1, 0.84, 0.2, 0.7, 0.86), c); g.S(poly(-0.4, 0.92, -0.36, -0.6, 0, -1, 0.38, -0.55, 0.42, 0.92), c); g.f(poly(-0.36, -0.6, 0, -1, 0, 0.88, -0.36, 0.88), g.L.glow(c, 0.5)); }],
  coin: [GOLD, (g, c) => { g.S(circle(0, 0, 0.88), c); g.l('M0 0', c, 0); g.o(circle(0, 0, 0.62), g.L.shade(c, 0.36), 0.08); g.S(starPath(4, 0.42, 0.42), g.L.glow(c, 0.5), { line: 0 }); g.shine(-0.42, -0.5, 0.15); }],
  ring: [GOLD, (g, c) => { g.S(path((p) => { p.arc(0, 0.22, 0.72, 0, TAU); p.moveTo(0.44, 0.22); p.arc(0, 0.22, 0.44, 0, TAU, true); }), c); g.S(poly(-0.3, -0.98, 0.3, -0.98, 0.42, -0.72, 0, -0.3, -0.42, -0.72), '#6fd2e6'); }],
  crown: [GOLD, (g, c) => { g.S(P('M-.9 .6 L-1 -.42 L-.46 .02 L0 -.8 L.46 .02 L1 -.42 L.9 .6 Q0 .84 -.9 .6Z'), c); for (const [x, y] of [[-1, -0.44], [0, -0.82], [1, -0.44]]) g.d(x * 0.96, y, 0.14, '#ef4f63'); g.d(0, 0.34, 0.16, '#5cc6dd'); }],
  moon: ['#f7e7a4', (g, c) => g.S(P('M.3 -.95 C-.6 -.95 -.95 -.3 -.9 .2 C-.8 .8 .1 1.2 .8 .55 C.1 .6 -.3 .2 -.25 -.3 C-.2 -.7 .05 -.86 .3 -.95Z'), c)],
  sun: ['#ffc63a', (g, c) => { g.S(starPath(10, 0.7), g.L.shade(c, 0.12)); g.S(circle(0, 0, 0.6), c); }],
  flake: ['#dff2ff', (g, c) => { for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3, x = Math.cos(a), y = Math.sin(a); g.l(`M${-x} ${-y} L${x} ${y}`, g.L.ink, 0.3); } for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, x = Math.cos(a), y = Math.sin(a); g.l(`M0 0 L${x * 0.96} ${y * 0.96} M${x * 0.55} ${y * 0.55} L${x * 0.8 - y * 0.26} ${y * 0.8 + x * 0.26} M${x * 0.55} ${y * 0.55} L${x * 0.8 + y * 0.26} ${y * 0.8 - x * 0.26}`, c, 0.15); } }],
  drop: ['#4aa9e6', (g, c) => { g.S(P('M0 -1 Q.76 .02 .7 .38 C.66 .8 .32 .98 0 .98 C-.32 .98 -.66 .8 -.7 .38 Q-.76 .02 0 -1Z'), c); g.shine(-0.28, 0.36, 0.15); }],
  flame: ['#ff8a2b', (g, c) => { g.S(P('M.1 -1 C.2 -.5 .84 -.2 .74 .42 C.66 .86 .3 1 0 1 C-.34 1 -.76 .8 -.74 .3 C-.72 0 -.5 -.16 -.44 -.46 Q-.2 -.3 -.16 -.1 Q.12 -.5 .1 -1Z'), c); g.f(P('M.04 -.1 C.1 .16 .42 .3 .36 .6 C.3 .84 .14 .9 0 .9 C-.2 .9 -.4 .76 -.36 .5 C-.3 .24 0 .2 .04 -.1Z'), '#ffe27a'); }],
  shell: ['#f0a58c', (g, c) => { g.S(P('M0 .9 L-.3 .72 C-1.1 .3 -1.1 -.7 0 -.86 C1.1 -.7 1.1 .3 .3 .72Z'), c); g.l('M0 .7 L0 -.7 M-.14 .6 L-.5 -.56 M.14 .6 L.5 -.56 M-.24 .54 L-.82 -.16 M.24 .54 L.82 -.16', g.L.shade(c, 0.34), 0.07); }],
  bubble: ['#a9e6f2', (g, c) => { g.S(circle(0, 0, 0.9), c); g.shine(-0.36, -0.4, 0.24, 0.9); g.d(0.42, 0.46, 0.1, 'rgba(255,255,255,.7)'); }],
  // of iron and wood
  gear: ['#a7b2bf', (g, c) => { g.S(path((p) => { for (let i = 0; i < 32; i++) { const a = ((i + 0.5) / 32) * TAU, k = i % 4 < 2 ? 0.98 : 0.74; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } p.closePath(); p.moveTo(0.3, 0); p.arc(0, 0, 0.3, 0, TAU, true); }), c); }],
  nut: ['#c3ccd6', (g, c) => { g.S(path((p) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.96, Math.sin(a) * 0.96); } p.closePath(); p.moveTo(0.42, 0); p.arc(0, 0, 0.42, 0, TAU, true); }), c); g.o(circle(0, 0, 0.56), g.L.shade(c, 0.35), 0.07); }],
  spanner: ['#b9c4cf', (g, c) => g.S(P('M-.98 -.62 L-.62 -.98 Q-.2 -1.02 -.14 -.5 L.62 .26 Q1.1 .26 1 .74 L.72 .5 L.5 .72 L.74 1 Q.26 1.1 .26 .62 L-.5 -.14 Q-1.02 -.2 -.98 -.62 L-.66 -.44 L-.46 -.66 L-.62 -.98Z'), c)],
  hammer: [WOOD, (g, c) => { g.S(box(-0.13, -0.5, 0.26, 1.48, 0.08), c); g.S(P('M-.8 -.95 L.6 -.95 L.86 -.62 L.6 -.36 L-.8 -.36Z'), STEEL); }],
  key: [GOLD, (g, c) => g.S(path((p) => { p.arc(0, -0.5, 0.46, 0, TAU); p.moveTo(0.2, -0.5); p.arc(0, -0.5, 0.2, 0, TAU, true); p.moveTo(-0.13, -0.1); p.lineTo(-0.13, 0.96); p.lineTo(0.5, 0.96); p.lineTo(0.5, 0.7); p.lineTo(0.13, 0.7); p.lineTo(0.13, 0.5); p.lineTo(0.4, 0.5); p.lineTo(0.4, 0.26); p.lineTo(0.13, 0.26); p.lineTo(0.13, -0.1); p.closePath(); }), c)],
  bomb: ['#3b3f4d', (g, c) => { g.l('M.3 -.6 Q.5 -1.05 .82 -.84', '#c9a36b', 0.13); g.d(0.86, -0.82, 0.2, '#ffb53c'); g.d(0.86, -0.82, 0.1, '#fff3b0'); g.S(box(0.02, -0.76, 0.44, 0.3, 0.06), g.L.glow(c, 0.2)); g.S(circle(-0.06, 0.2, 0.76), c); g.shine(-0.36, -0.1, 0.18, 0.5); }],
  sword: [STEEL, (g, c) => { g.S(P('M0 -1.05 L.2 -.78 L.17 .36 L-.17 .36 L-.2 -.78Z'), c); g.l('M0 -.8 L0 .3', g.L.shade(c, 0.35), 0.07); g.S(box(-0.46, 0.3, 0.92, 0.2, 0.08), GOLD); g.S(box(-0.11, 0.48, 0.22, 0.4, 0.06), '#7a4a35'); g.S(circle(0, 0.92, 0.15), GOLD); }],
  shield: ['#3f78b5', (g, c) => { g.S(P('M0 -.95 Q.5 -.7 .86 -.78 C.94 .1 .6 .72 0 1 C-.6 .72 -.94 .1 -.86 -.78 Q-.5 -.7 0 -.95Z'), c); g.f(P('M0 -.72 L0 .74 C.44 .48 .68 .02 .66 -.54 Q.34 -.52 0 -.72Z'), g.L.glow(c, 0.4)); g.S(circle(0, -0.05, 0.22), GOLD); }],
  potion: ['#c04fb4', (g, c) => { g.S(P('M-.24 -.86 L.24 -.86 L.22 -.36 C.7 -.1 .82 .3 .74 .6 C.66 .94 .3 .98 0 .98 C-.3 .98 -.66 .94 -.74 .6 C-.82 .3 -.7 -.1 -.22 -.36Z'), '#dcecf0'); g.f(P('M-.62 .22 Q0 .02 .62 .22 Q.72 .8 .3 .86 L-.3 .86 Q-.72 .8 -.62 .22Z'), c); g.S(box(-0.3, -1, 0.6, 0.24, 0.06), WOOD); g.d(0.2, 0.44, 0.1, 'rgba(255,255,255,.6)'); g.shine(-0.4, 0.3, 0.13); }],
  lantern: ['#ffcf62', (g, c) => { g.l('M-.3 -.7 Q0 -1.2 .3 -.7', g.L.ink, 0.12); g.S(box(-0.52, -0.5, 1.04, 1.16, 0.14), c); g.f(circle(0, 0.12, 0.28, 0.4), '#fff6c8'); g.S(P('M-.68 -.44 L-.4 -.78 L.4 -.78 L.68 -.44Z'), '#6d5348'); g.S(box(-0.66, 0.62, 1.32, 0.28, 0.08), '#6d5348'); }],
  candle: ['#f3e6c8', (g, c) => { g.S(box(-0.34, -0.2, 0.68, 1.16, 0.08), c); g.S(P('M0 -1.02 Q.34 -.6 .2 -.36 Q0 -.18 -.2 -.36 Q-.34 -.6 0 -1.02Z'), '#ffb53c'); }],
  bell: [GOLD, (g, c) => { g.S(circle(0, 0.74, 0.22), g.L.shade(c, 0.3)); g.S(P('M-.92 .62 Q-.62 .4 -.6 -.1 C-.58 -.7 -.3 -.88 0 -.9 C.3 -.88 .58 -.7 .6 -.1 Q.62 .4 .92 .62 Q0 .84 -.92 .62Z'), c); g.d(0, -0.94, 0.13, c); g.shine(-0.3, -0.36, 0.14); }],
  letter: ['#f4e7cf', (g, c) => { g.S(box(-0.95, -0.64, 1.9, 1.3, 0.08), c); g.l('M-.9 -.56 L0 .14 L.9 -.56', g.L.shade(c, 0.45), 0.09); g.S(circle(0, 0.14, 0.2), '#d1453b'); }],
  parcel: ['#c99a63', (g, c) => { g.S(box(-0.86, -0.7, 1.72, 1.5, 0.08), c); g.f(box(-0.16, -0.66, 0.32, 1.42, 0), '#e2513f'); g.f(box(-0.82, -0.12, 1.64, 0.28, 0), '#e2513f'); g.S(P('M0 -.66 Q-.6 -1.16 -.56 -.72 Q-.3 -.56 0 -.66 Q.6 -1.16 .56 -.72 Q.3 -.56 0 -.66Z'), '#ef6a53'); }],
  book: ['#3f7f6b', (g, c) => { g.S(box(-0.74, -0.92, 1.5, 1.8, 0.1), c); g.f(box(-0.6, 0.58, 1.34, 0.2, 0), '#f6ecd6'); g.f(box(-0.74, -0.9, 0.24, 1.46, 0), g.L.shade(c, 0.35)); g.S(starPath(4, 0.4, 0.34), GOLD, { line: 0 }); }],
  cup: ['#d8674a', (g, c) => { g.o(circle(0.72, 0, 0.32, 0.36), g.L.ink, 0.36); g.o(circle(0.72, 0, 0.32, 0.36), c, 0.18); g.S(P('M-.72 -.6 L.72 -.6 Q.72 .84 .3 .84 L-.3 .84 Q-.72 .84 -.72 -.6Z'), c); g.S(circle(0, -0.6, 0.72, 0.2), '#5d3a28'); }],
  boot: ['#8b5a3a', (g, c) => { g.S(P('M-.6 -.9 L.1 -.9 L.16 .1 Q.92 .2 .94 .7 L-.62 .7Z'), c); g.S(box(-0.7, 0.62, 1.7, 0.26, 0.08), '#4b352b'); g.S(box(-0.68, -0.98, 0.88, 0.3, 0.1), g.L.glow(c, 0.4)); }],
  // that is not wanted, and the rest
  bone: ['#f1ead8', (g, c) => g.S(P('M-.5 -.24 C-1.1 -.2 -1.1 -.8 -.66 -.74 C-.6 -1.16 -.1 -.96 -.24 -.5 L.5 .24 C1.1 .2 1.1 .8 .66 .74 C.6 1.16 .1 .96 .24 .5Z'), c)],
  skull: ['#efe6d2', (g, c) => { g.S(P('M0 -.95 C.62 -.95 .92 -.5 .88 -.02 C.86 .3 .6 .4 .52 .52 L.48 .9 L-.48 .9 L-.52 .52 C-.6 .4 -.86 .3 -.88 -.02 C-.92 -.5 -.62 -.95 0 -.95Z'), c); g.d(-0.36, 0, 0.23, g.L.ink); g.d(0.36, 0, 0.23, g.L.ink); g.f(poly(0, 0.22, 0.12, 0.44, -0.12, 0.44), g.L.ink); g.l('M-.18 .66 L-.18 .88 M.18 .66 L.18 .88 M0 .66 L0 .88', g.L.ink, 0.07); }],
  stone: ['#a5a3a0', (g, c) => { g.S(P('M-.9 .3 L-.7 -.42 L-.1 -.8 L.6 -.56 L.95 .16 L.62 .76 L-.5 .8Z'), c); g.l('M-.1 -.8 L-.02 -.1 L.62 .76 M-.02 -.1 L-.7 .14', g.L.shade(c, 0.32), 0.07); }],
  balloon: ['#e8534f', (g, c) => { g.l('M0 .72 Q.16 .9 0 1.1', g.L.ink, 0.07); g.S(P('M0 .66 C-.7 .4 -.8 -.2 -.76 -.4 C-.66 -.86 -.3 -1 0 -1 C.3 -1 .66 -.86 .76 -.4 C.8 -.2 .7 .4 0 .66Z'), c); g.S(poly(-0.14, 0.78, 0.14, 0.78, 0, 0.62), c); g.shine(-0.32, -0.55, 0.19); }],
  pearl: ['#f6eee0', (g, c) => { g.S(circle(0, 0, 0.88), c); g.d(0.2, 0.3, 0.5, 'rgba(150,170,220,.28)'); g.d(-0.1, -0.12, 0.42, 'rgba(255,220,235,.5)'); g.shine(-0.34, -0.42, 0.3, 0.95); g.d(0.46, 0.44, 0.1, 'rgba(255,255,255,.8)'); }],
  ball: ['#f0f0ea', (g, c) => { g.S(circle(0, 0, 0.92), c); g.l('M-.9 -.1 Q0 .5 .9 -.1 M-.2 -.9 Q.3 0 -.2 .9', '#d1453b', 0.13); g.shine(-0.4, -0.5, 0.16); }],
  planet: ['#e08f5a', (g, c) => { g.S(circle(0, 0, 0.7), c); g.l('M-.58 -.2 Q0 -.02 .6 -.24 M-.62 .2 Q0 .4 .58 .16', g.L.shade(c, 0.3), 0.1); g.l('M-.62 .22 C-1.5 .8 .2 .66 .8 0 C1.3 -.6 .9 -.62 .6 -.4', '#f7d79a', 0.14); }],
  rocket: ['#eceff4', (g, c) => { g.f(P('M-.24 .7 Q0 1.3 .24 .7Z'), '#ffa630'); g.S(P('M-.36 .3 L-.76 .8 L-.3 .68Z M.36 .3 L.76 .8 L.3 .68Z'), '#d9483b'); g.S(P('M0 -1.05 C.46 -.6 .46 .2 .32 .74 L-.32 .74 C-.46 .2 -.46 -.6 0 -1.05Z'), c); g.S(circle(0, -0.2, 0.2), '#57b4d8'); }],
  flag: ['#e14b45', (g, c) => { g.S(box(-0.66, -1, 0.18, 2, 0.06), WOOD); g.S(P('M-.48 -.92 Q0 -1.1 .3 -.84 Q.6 -.66 .95 -.8 L.86 .06 Q.5 .22 .2 0 Q-.1 -.16 -.48 -.02Z'), c); }],
  slime: ['#7cc65a', (g, c) => { g.S(P('M-.95 .7 C-1 -.4 -.5 -.8 0 -.8 C.5 -.8 1 -.4 .95 .7 Q0 .96 -.95 .7Z'), c); g.d(-0.3, 0.06, 0.13, g.L.ink); g.d(0.3, 0.06, 0.13, g.L.ink); g.shine(-0.44, -0.4, 0.18); }],
  bee: ['#f6c343', (g, c) => { g.S(circle(-0.22, -0.56, 0.42, 0.3, 0.5), '#e4f4fb'); g.S(circle(0.3, -0.6, 0.42, 0.3, -0.5), '#e4f4fb'); g.S(circle(0, 0.16, 0.86, 0.6), c); g.l('M-.1 -.38 Q.06 .16 -.1 .7 M.32 -.36 Q.46 .16 .32 .64', g.L.ink, 0.2); g.d(-0.56, 0.06, 0.1, g.L.ink); }],
  fly: ['#5a5f6e', (g, c) => { g.S(circle(-0.4, -0.3, 0.5, 0.26, 0.7), '#dbe9ee'); g.S(circle(0.4, -0.3, 0.5, 0.26, -0.7), '#dbe9ee'); g.S(circle(0, 0.2, 0.42, 0.62), c); g.S(circle(-0.2, -0.38, 0.22), '#c9483d'); g.S(circle(0.2, -0.38, 0.22), '#c9483d'); }],
};
export const isThing = (name) => !!SHAPES[name];
const pictures = {};
export const isPicture = (name) => /\.(png|webp|jpe?g|svg)$/i.test(name || '');
export function picture(name) { // a picture out of the concept's own folder
  if (!pictures[name]) { const im = (pictures[name] = new Image()); im.src = (globalThis.PACK?.pictures ?? {})[name] ?? name; }
  return pictures[name].complete && pictures[name].width ? pictures[name] : null;
}
export const colourOf = (name, tint) => (isColour(tint) ? tint : SHAPES[name]?.[0] ?? '#d8a24a');

// Draws one thing with its middle at x, y, r from the middle to the edge. o: tint, turn, k (grown or shrunk), a (how much is seen), wide (turned on
// its own axis, for coins), flash (white, for a blink)
const SIZES = [6, 8, 10, 13, 17, 22, 28, 36, 48, 64, 90, 130]; // a thing is drawn in these sizes and kept; what grows or shrinks makes no new picture
export function thing(ctx, name, x, y, r, L, o = {}) {
  const im = isPicture(name) ? picture(name) : null, c = L.on(colourOf(name, o.tint));
  ctx.save(); ctx.translate(x, y);
  if (o.turn) ctx.rotate(o.turn);
  if (o.wide !== undefined) ctx.scale(o.wide, 1);
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  const k = o.k ?? 1;
  if (im) { const f = (r * 2 * k) / Math.max(im.width, im.height); ctx.drawImage(im, -im.width * f / 2, -im.height * f / 2, im.width * f, im.height * f); } else { const R = SIZES.find((n) => n >= r - 0.05) ?? r; put(ctx, kept(`thing ${name} ${c} ${R} ${L.ink}`, R * 2.7, R * 2.7, (q) => drawThing(q, name, R, c, L)), 0, 0, (k * r) / R); }
  ctx.restore();
}
export function drawThing(ctx, name, r, c, L) {
  const lw = Math.max(1.5, r * 0.12) / r;
  ctx.scale(r, r); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const g = {
    L,
    S: (p, fill, o = {}) => solid(ctx, p, fill, 0.9, L, { line: lw, ...o }),
    f: (p, fill) => { ctx.fillStyle = fill; ctx.fill(p); },
    l: (d, colour, w) => { if (!w) return; ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.stroke(P(d)); },
    o: (p, colour, w) => { ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.stroke(p); },
    d: (x, y, q, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, q, 0, TAU); ctx.fill(); },
    shine: (x, y, q, a) => shine(ctx, x, y, q, a),
  };
  if (SHAPES[name]) { SHAPES[name][1](g, c); return; }
  g.S(circle(0, 0, 0.9), c); // not known: a token with its letters
  ctx.fillStyle = bright(c) > 0.55 ? L.ink : '#fff8ea'; ctx.font = `800 ${[...String(name)].length > 2 ? 0.7 : 0.95}px ${L.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText([...String(name)].slice(0, 3).join(''), 0, 0.05);
}
