// The game's own icon, drawn from the idea's colours (data/game.json): npm run icons
// A blade standing in a hill before the sun, in public/pwa-192x192.png and pwa-512x512.png. A picture of your own? Lay it there under the same names, and do not run this again.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

process.chdir(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const game = JSON.parse(readFileSync('data/game.json', 'utf8')), kind = String(game.world?.kind || 'meadow').toLowerCase();
const rgb = (h, other) => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : other; };
const LAND = {
  meadow: [[116, 160, 52], [66, 112, 40]], forest: [[70, 112, 52], [38, 74, 40]], snow: [[226, 234, 246], [150, 172, 204]],
  desert: [[226, 168, 92], [178, 98, 58]], isle: [[232, 206, 140], [86, 144, 62]], flat: [[128, 160, 84], [84, 122, 62]]
};
const [near, back] = LAND[kind] || LAND.meadow, top = rgb(game.look?.sky, [79, 147, 214]), low = rgb(game.look?.mist, [244, 226, 186]),
  sun = rgb(game.look?.light, [255, 226, 160]);
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), clamp = (v) => Math.max(0, Math.min(1, v));

/** The colour at (x, y), both 0 to 1 from the upper left. All that matters lies in the middle four fifths: a phone may cut the icon round. */
function at(x, y) {
  let c = mix(top, low, clamp(y * 1.5) ** 1.4); const d = Math.hypot(x - 0.5, y - 0.40);
  c = mix(c, sun, clamp(1 - d / 0.62) ** 2 * 0.75); if (d < 0.235) c = mix(sun, [255, 255, 246], 0.55);
  if (y > 0.60 + 0.07 * Math.sin(x * 7 + 0.6)) c = mix(back, low, 0.18);
  const u = x - 0.5, v = y, steel = [236, 241, 248], dark = [128, 146, 170];
  // the blade, its point up
  if (v > 0.17 && v < 0.63 && Math.abs(u) < 0.042 * clamp((v - 0.17) / 0.10)) { c = u < -0.006 ? steel : u > 0.006 ? dark : mix(steel, dark, 0.5); }
  if (y > 0.725 + 0.03 * Math.cos(x * 6 - 2.2)) c = mix(near, back, clamp((y - 0.74) * 2.2));
  if (Math.abs(v - 0.64) < 0.022 && Math.abs(u) < 0.135) c = v < 0.638 ? [222, 170, 74] : [172, 118, 42];      // the hilt's bar
  if (Math.abs(u) < 0.024 && v > 0.66 && v < 0.775) c = Math.floor(v * 60) % 2 ? [92, 56, 32] : [70, 42, 24];
  if (Math.hypot(u, v - 0.80) < 0.04) c = v < 0.80 ? [222, 170, 74] : [172, 118, 42];
  return c;
}
mkdirSync('public', { recursive: true });
for (const n of [192, 512]) {
  const png = new PNG({ width: n, height: n }), S = 4;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const c = [0, 0, 0];
      for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) at((i + (a + 0.5) / S) / n, (j + (b + 0.5) / S) / n).forEach((v, k) => { c[k] += v / S / S; });
      png.data.set([...c.map(Math.round), 255], (j * n + i) * 4);
    }
  const out = PNG.sync.write(png); writeFileSync(`public/pwa-${n}x${n}.png`, out); console.log(`public/pwa-${n}x${n}.png  ${(out.length / 1024).toFixed(0)} KB`);
}
