// The tools that look at a page, and what a page may lean on. The browser's test is left out where no Chrome or Edge is installed.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { REST } from '../src/view/cast.js';
import { findBrowser, openBrowser } from '../tools/browser.mjs';

test('REST has every name that Person.tick reads, each with the value that means nothing', () => {
  const code = readFileSync(new URL('../src/view/cast.js', import.meta.url), 'utf8'),
    man = code.slice(code.indexOf('export class Person'), code.indexOf('/* ---- beasts ---- */'));
  const read = [...new Set([...man.matchAll(/\bst\.([a-zA-Z]+)/g)].map((m) => m[1]))]; expect(read.length).toBeGreaterThan(20);
  expect(read.filter((k) => !(k in REST))).toEqual([]); for (const k of ['act', 'gather', 'dash', 'look', 'floor']) expect(REST[k]).toBe(null);
  for (const k of ['swims', 'sneaks', 'dead', 'guard', 'wind', 'draw', 'flinch', 'fade']) expect(!!REST[k]).toBe(false);
  expect(Math.min(REST.blocked, REST.parried)).toBeGreaterThan(1);
});

test.skipIf(!findBrowser())('a page whose script does not come is told of at once, by the file\'s name; one without a picture still begins', async () => {
  const pages = { '/bad': '<script type="module" src="/src/gone.js"></script>', '/good': '<img src="/lost.png"><script>window.dev = { ready: true, errors: [] }</script>' };
  const server = createServer((q, r) => { const page = pages[q.url]; r.writeHead(page ? 200 : 404, { 'content-type': 'text/html' }); r.end(page || 'not here'); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}`, b = await openBrowser({ size: '800x600' });
  try {
    const t = Date.now(); await expect(b.open(`${url}/bad`)).rejects.toThrow(/gone\.js did not come \(404/); expect(Date.now() - t).toBeLessThan(5000);
    await b.open(`${url}/good`); expect(b.missing.map((m) => m.file)).toEqual(['/lost.png']);
  } finally { await b.close(); server.close(); }
}, 40000);
