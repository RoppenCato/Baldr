// The small server part of reports by voice: takes what report.js sends and lays it in reports/ beside the game, on this computer. Only Node, nothing to install.
//
//   Vite (vite.config.js):   import { reports } from './report-server.js';     plugins: [reports()]
//   Any Node server:         import { door } from './report-server.js';        const take = door();   (req, res) => take(req, res, () => ...the rest)
//   By itself:               node report-server.js dist 4173                   serves a built game with the door in it
//
// It answers only a page it has served itself: another site open in the same browser cannot reach it. When a voice has come, reports.py beside it writes it out with Whisper, if there is one.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ID = /^\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d$/, NAME = /^(before_\d+\.jpg|while_\d+\.jpg|at\.jpg|end\.jpg|voice\.(wav|webm|mp4)|now\.save|report\.json)$/;
const MOST = 40e6;      // bytes a file

/** folder: where they lie. words: false if no voice is to be written out here. python: what Python is called. */
export function door({ folder = 'reports', url = '/__report', words = true, python = process.platform === 'win32' ? 'python' : 'python3' } = {}) {
  const root = resolve(folder);
  const line = [];
  let writes = false;
  const next = () => {
    const id = line.shift();
    if (!id) return;
    const by = [join(HERE, 'reports.py'), resolve('tools/reports.py')].find(existsSync);
    if (!by) return undone(id);
    writes = true;
    const p = spawn(python, [by, 'words', join(root, id)], { stdio: 'ignore', windowsHide: true });
    const over = () => { if (writes) { writes = false; const d = read(id); if (d && d.words == null) undone(id); next(); } };
    p.on('error', over); p.on('exit', over);
  };
  const file = (id) => join(root, id, 'report.json');
  const read = (id) => { try { return JSON.parse(readFileSync(file(id), 'utf8')); } catch { return null; } };
  const write = (id, d) => { writeFileSync(file(id) + '.new', JSON.stringify(d, null, '\t')); renameSync(file(id) + '.new', file(id)); };
  const undone = (id) => { const d = read(id); if (d) write(id, { ...d, nowhisper: true }); };      // told so that the page does not wait for it; reports.py tries again

  return (req, res, pass) => {
    const path = (req.url || '').split('?')[0];
    if (path !== url && !path.startsWith(url + '/')) return pass ? pass() : (res.statusCode = 404, res.end());
    const say = (code, d) => { res.statusCode = code; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(d)); };
    const site = req.headers['sec-fetch-site'];
    if (req.headers['x-report'] !== '1' || site && site !== 'same-origin') return say(403, { no: 'only the game itself' });
    const [id, name] = path.slice(url.length + 1).split('/');
    if (!id) return say(200, { reports: true, there: existsSync(root) ? readdirSync(root).filter((q) => ID.test(q)).length : 0 });
    if (!ID.test(id) || !(NAME.test(name) || name === 'state' && req.method === 'PUT')) return say(400, { no: 'not a report' });
    const to = join(root, id, name);
    if (req.method === 'GET') {
      if (name !== 'report.json' || !existsSync(to)) return say(404, {});
      return say(200, read(id));
    }
    if (req.method !== 'PUT') return say(405, {});
    const parts = []; let size = 0;
    req.on('data', (b) => { size += b.length; if (size > MOST) { say(413, {}); req.destroy(); } else parts.push(b); });
    req.on('end', () => {
      if (size > MOST) return;
      const b = Buffer.concat(parts);
      if (name === 'state') {
        const d = read(id), s = String(b);
        if (!d || !['good', 'again'].includes(s)) return say(400, {});
        write(id, { ...d, state: s });
        return say(200, {});
      }
      if (name === 'report.json') try { JSON.parse(String(b)); } catch { return say(400, {}); }
      mkdirSync(join(root, id), { recursive: true });
      writeFileSync(to + '.new', b); renameSync(to + '.new', to);
      if (name === 'report.json') {
        const d = read(id), voice = ['wav', 'webm', 'mp4'].some((k) => existsSync(join(root, id, 'voice.' + k)));
        if (d.words == null && voice && words) { line.push(id); if (!writes) next(); } else if (d.words == null) undone(id);
      }
      say(200, {});
    });
  };
}

/** For Vite: the same door in `vite` and in `vite preview`. */
export function reports(options = {}) {
  return { name: 'reports-by-voice', configureServer(s) { s.middlewares.use(door(options)); }, configurePreviewServer(s) { s.middlewares.use(door(options)); } };
}

const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };

/** A folder served with the door in it. host '127.0.0.1' (this computer only) or '0.0.0.0' (a phone on the same network too). */
export function serve(dir, port = 4173, options = {}, host = '127.0.0.1') {
  const take = door(options), base = resolve(dir);
  return new Promise((ok) => {
    const s = createServer((req, res) => take(req, res, () => {
      let f = normalize(join(base, decodeURIComponent((req.url || '/').split('?')[0])));
      if (f !== base && !f.startsWith(base + sep)) return res.writeHead(403).end();
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) return res.writeHead(404).end('not here');
      res.writeHead(200, { 'content-type': (KIND[extname(f).toLowerCase()] || 'application/octet-stream') + (/\.(html|js|css|json|svg)$/.test(f) ? '; charset=utf-8' : ''), 'cache-control': 'no-cache' });
      createReadStream(f).pipe(res);
    }));
    s.listen(port, host, () => ok(s));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir = 'dist', port = '4173', host] = process.argv.slice(2);
  await serve(dir, Number(port), {}, host);
  console.log(`http://localhost:${port}/   (${resolve(dir)}; reports go to ${resolve('reports')})`);
}
