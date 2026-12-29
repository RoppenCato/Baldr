// A small server that behaves like Cloudflare Pages, for trying a published game at home: a missing file is answered with the
// page and "200", never with "not found". And it can behave badly on purpose, as a network does.
//
//   const site = await startHost({ port: 4195, dir: 'dist' });   site.dir = 'the next build' is a publish
//   site.never = /\.png$/    these never get an answer          site.missing = /\.png$/   these are not there yet (a publish half done)
//   site.changes = true      sw.js is another one at every ask   await site.down() / site.up()   the network is gone, is back
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const KINDS = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', ogg: 'audio/ogg', mp3: 'audio/mpeg', woff2: 'font/woff2' };

export async function startHost({ port, dir, folder = '/' }) {
  let asked = 0;
  const site = {
    dir,
    never: null,
    missing: null,
    changes: false,
    url: `http://localhost:${port}${folder}`,
    /** Files that were asked for and answered with the page: the sign of a build that asks for files that are gone. */
    wrong: [],
    down: () =>
      new Promise((done) => {
        server.close(done);
        server.closeAllConnections();
      }),
    up: () => new Promise((done) => server.listen(port, done)),
  };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (site.never?.test(path)) return; // the request hangs
    if (path === `${folder}index.html`) return res.writeHead(308, { location: folder }).end();
    const name = path.startsWith(folder) ? path.slice(folder.length) : '';
    let file = join(site.dir, name || 'index.html');
    const there = path.startsWith(folder) && !name.includes('..') && existsSync(file) && statSync(file).isFile() && !site.missing?.test(path);
    if (!there) {
      if (extname(path)) site.wrong.push(path);
      file = join(site.dir, 'index.html');
    }
    let body = readFileSync(file);
    if (site.changes && name === 'sw.js') body = Buffer.concat([body, Buffer.from(`\n// ${++asked}`)]);
    const etag = `"${createHash('sha1').update(body).digest('hex')}"`;
    const head = { 'content-type': KINDS[extname(file).slice(1)] ?? 'application/octet-stream', 'cache-control': 'public, max-age=0, must-revalidate', etag };
    if (req.headers['if-none-match'] === etag) return res.writeHead(304, head).end();
    res.writeHead(200, head).end(req.method === 'HEAD' ? undefined : body);
  });
  await site.up();
  return site;
}
