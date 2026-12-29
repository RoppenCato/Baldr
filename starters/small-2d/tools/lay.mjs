// Makes one page with everything in it (code, idea, sounds): node tools/lay.mjs [--out C:/somewhere/name.html]
// play.html beside index.html opens with a double click, can be sent to a friend as one file, or put on any web page. Make it anew after a change.
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fetchSounds } from './sounds.mjs';
const root = resolve(fileURLToPath(import.meta.url), '..', '..');
export function bundle(start) { // our own scripts only: `import { a } from`, `import * as a from`, `export const|function|class`, `export { a } [from]`
  const ids = new Map(), out = []; const add = (file) => { if (ids.has(file)) return ids.get(file); const id = ids.size; ids.set(file, id); const names = []; const need = (p) => `R(${add(resolve(dirname(file), p))})`, list = (s) => s.split(',').map((q) => q.trim()).filter(Boolean).map((q) => q.split(/\s+as\s+/)); let s = readFileSync(file, 'utf8');
    s = s.replace(/^import \{([^}]*)\} from '([^']+)';/gm, (_, a, p) => `const { ${list(a).map(([n, as]) => (as ? `${n}: ${as}` : n)).join(', ')} } = ${need(p)};`).replace(/^import \* as (\w+) from '([^']+)';/gm, (_, a, p) => `const ${a} = ${need(p)};`).replace(/^export \{([^}]*)\} from '([^']+)';/gm, (_, a, p) => { const q = `_${names.length}`; for (const [n, as] of list(a)) names.push(`${as ?? n}: ${q}.${n}`); return `const ${q} = ${need(p)};`; }).replace(/^export \{([^}]*)\};/gm, (_, a) => { for (const [n, as] of list(a)) names.push(as ? `${as}: ${n}` : n); return ''; }).replace(/^export (async function|function|const|class) (\w+)/gm, (_, k, n) => { names.push(n); return `${k} ${n}`; });
    if (/^(import|export) /m.test(s)) throw new Error(`${relative(root, file)}: a form of import or export that tools/lay.mjs does not know`); out[id] = `// ${relative(root, file).replace(/\\/g, '/')}\nF[${id}] = () => {\n${s}\nreturn { ${names.join(', ')} };\n};`; return id; };
  const id = add(resolve(start)); return `'use strict';\nconst F = [], M = [], R = (i) => (M[i] ??= F[i]());\n${out.join('\n')}\nR(${id});`;
}
export async function lay(out = join(root, 'play.html')) {
  const said = await fetchSounds(root), game = JSON.parse(readFileSync(join(root, 'data', 'game.json'), 'utf8')), list = join(root, 'sounds', 'index.json'), sounds = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}; for (const s of Object.values(sounds)) s.files = s.files.map((f) => `data:audio/ogg;base64,${readFileSync(join(root, 'sounds', f)).toString('base64')}`);
  const safe = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'), page = readFileSync(join(root, 'index.html'), 'utf8').replace(/<script>[\s\S]*?<\/script>\s*/, '').replace('<script type="module" src="src/main.js"></script>', () => `<script>window.PACK = ${safe(JSON.stringify({ game, sounds }))};</script>\n<script>(() => {\n${safe(bundle(join(root, 'src', 'main.js')))}\n})();</script>`).replaceAll('{{GAME}}', () => game.name.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]));
  writeFileSync(out, page); return `${said ? said + '\n' : ''}${out}, ${(statSync(out).size / 1024 / 1024).toFixed(1)} MB: opens with a double click`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const i = process.argv.indexOf('--out'); console.log(await lay(i > 0 ? resolve(process.argv[i + 1]) : undefined)); }
