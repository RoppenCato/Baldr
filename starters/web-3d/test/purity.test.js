// The rules know nothing of a picture, a page or a clock: so they run in Node, for the tests and the bot, and the same hands give the same game.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

const dir = (d) => readdirSync(new URL(`../src/${d}/`, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => [
  `${d}/${f}`, readFileSync(new URL(`../src/${d}/${f}`, import.meta.url), 'utf8')]);
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/'[^'\n]*'|"[^"\n]*"/g, (q) => (/^['"](\.|three)/.test(q) ? q : "''"));

test.each([...dir('rules'), ...dir('data')])('%s', (name, text) => {
  const s = bare(text);
  for (const [, from] of s.matchAll(/from\s+['"]([^'"]+)['"]/g)) expect(from, `${name} takes from ${from}`).toMatch(/^\.\/[a-z]+\.js$|^\.\.\/(rules|data)\/[a-z]+\.js$/);
  for (const no of ['window', 'document', 'localStorage', 'performance', 'Date', 'Math.random', 'setTimeout', 'requestAnimationFrame', 'fetch(', 'THREE'])
    expect(new RegExp(`(^|[^\\w.])${no.replace(/[.(]/g, '\\$&')}`).test(s), `${name} uses ${no}`).toBe(false);
});
