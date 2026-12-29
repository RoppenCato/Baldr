// What a phone has to fetch. A bigger thing? Make it smaller first (npm run squeeze for a figure, 96 kbit/s for a sound), and raise the number here only on purpose.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';

const at = (p) => new URL(`../public/${p}`, import.meta.url), size = (d) => readdirSync(at(d)).map((f) => [f, statSync(at(`${d}/${f}`)).size]),
  MB = 1024 * 1024, sum = (l) => l.reduce((s, [, n]) => s + n, 0) / MB;
const FIGURES = /^(people|wolf|boar)\.glb$/;
test('the figures are under 2 MB together, houses and other models of your own under 3 more', () => {
  const all = size('models'); expect(sum(all.filter(([f]) => FIGURES.test(f)))).toBeLessThan(2);
  expect(sum(all.filter(([f]) => !FIGURES.test(f)))).toBeLessThan(3);
});
test('the sounds without the music are under 2 MB, a piece of music under 1.5', () => {
  const s = size('sounds'); expect(sum(s.filter(([f]) => !/^music_/.test(f)))).toBeLessThan(2);
  for (const [f, n] of s) if (/^music_/.test(f)) expect(n / MB, f).toBeLessThan(1.5);
});
test('every sound the table names is there, and everything has its credits', () => {
  const D = JSON.parse(readFileSync(new URL('../src/data/sounds.json', import.meta.url), 'utf8')), names = new Set(readdirSync(at('sounds')));
  for (const [name, r] of Object.entries(D.sounds)) for (let k = 1; k <= r.n; k++) expect(names.has(`${name}_${k}.mp3`), `${name}_${k}`).toBe(true);
  for (const name of Object.keys(D.music)) expect(names.has(`music_${name}.mp3`), name).toBe(true);
  expect(existsSync(at('sounds/CREDITS.md'))).toBe(true); expect(existsSync(at('models/CREDITS.md'))).toBe(true);
});
test('the icons are there', () => { for (const n of [192, 512]) expect(existsSync(at(`pwa-${n}x${n}.png`))).toBe(true); });
