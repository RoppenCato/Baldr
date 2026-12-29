// Makes one page with everything in it (code, idea, sounds): node tools/lay.mjs [--out C:/somewhere/name.html]
// play.html beside index.html opens with a double click, can be sent to a friend as one file, or put on any web page. Make it anew after a change.
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fetchSounds } from './sounds.mjs';
const root = resolve(fileURLToPath(import.meta.url), '..', '..');
// The same text with everything blanked that is not code (strings, templates, comments, patterns), each sign in its place, so that what looks like code is code.
export function bare(s) {
  const o = [...s]; let i = 0; const hide = (from, to) => { for (let k = from; k < to; k++) if (o[k] !== '\n') o[k] = ' '; }, deep = []; // deep: the braces open inside a template's ${ }
  const template = () => { const from = i; while (i < s.length) { if (s[i] === '\\') { i += 2; continue; } if (s[i] === '`') { hide(from, i); i++; return; } if (s[i] === '$' && s[i + 1] === '{') { hide(from, i); i += 2; deep.push(0); return; } i++; } };
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { const e = s.indexOf('\n', i), to = e < 0 ? s.length : e; hide(i, to); i = to; } else if (c === '/' && d === '*') { const to = s.indexOf('*/', i + 2) + 2; hide(i, to); i = to; } else if (c === "'" || c === '"') { const from = i++; while (i < s.length && s[i] !== c && s[i] !== '\n') i += s[i] === '\\' ? 2 : 1; hide(from + 1, i); i++; } else if (c === '`') { i++; template(); } else if (deep.length && c === '{') { deep[deep.length - 1]++; i++; } else if (deep.length && c === '}') { if (deep[deep.length - 1]-- === 0) { deep.pop(); i++; template(); } else i++; } else if (c === '/') {
      let k = i - 1; while (k >= 0 && /\s/.test(o[k])) k--; const before = o.slice(Math.max(0, k - 9), k + 1).join('');
      if (k < 0 || /[(,=:[!&|?{};+\-*%~^<>]$/.test(before) || /(^|[^\w$.])(return|typeof|case|of|in|else)$/.test(before)) { const from = i++; let set = false; while (i < s.length && s[i] !== '\n' && (set || s[i] !== '/')) { if (s[i] === '\\') i++; else if (s[i] === '[') set = true; else if (s[i] === ']') set = false; i++; } hide(from + 1, i); i++; } else i++;
    } else i++;
  }
  return o.join('');
}
// Our own scripts in one. It knows `import { a, b as c } from`, `import * as a from`, `import '...'`, `export const|function|async function|class`, `export { a } [from]`;
// whatever else a browser would take it refuses with the file and the line, and also a name that is not there, and two files that import each other.
export function bundle(start) {
  const ids = new Map(), out = [], has = [], open = [], short = (f) => relative(root, f).replace(/\\/g, '/');
  const add = (file) => {
    if (ids.has(file)) return ids.get(file); const id = ids.size, s = readFileSync(file, 'utf8'), code = bare(s), names = [], gives = new Set(); ids.set(file, id); open.push(file);
    const stop = (at, why) => { throw new Error(`${short(file)}:${s.slice(0, at).split('\n').length}: ${why}\n    ${s.slice(at, at + 110).split('\n')[0]}`); }, list = (q) => q.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').split(',').map((v) => v.trim()).filter(Boolean).map((v) => v.split(/\s+as\s+/)), give = (n, from, at) => { if (gives.has(n)) stop(at, `"${n}" is exported twice`); gives.add(n); names.push(n === from ? n : `${n}: ${from}`); };
    const need = (at, p, wants = []) => { if (!p.startsWith('.')) stop(at, 'tools/lay.mjs packs our own files only ("./..."), no package'); const f = resolve(dirname(file), p); if (!existsSync(f)) stop(at, `there is no file ${p}`); if (open.includes(f)) stop(at, `these files import each other: ${[...open.slice(open.indexOf(f)), f].map(short).join(' -> ')}. index.html runs that, one page cannot: put what both need into a third file`); const n = add(f); for (const [w] of wants) if (!has[n].has(w)) stop(at, `${short(f)} exports no "${w}"`); return `R(${n})`; };
    let text = '', done = 0, q = 0;
    for (const m of code.matchAll(/(?<![\w$.])(import|export)(?![\w$])/g)) {
      const at = m.index; if (at < done || /^\s*:/.test(code.slice(at + 6))) continue; const rest = s.slice(at), is = (r) => r.exec(rest); let f, to = '';
      if ((f = is(/^import\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\2\s*;?/))) { const l = list(f[1]); to = `const { ${l.map(([n, as]) => (as ? `${n}: ${as}` : n)).join(', ')} } = ${need(at, f[3], l)};`; } else if ((f = is(/^import\s*\*\s*as\s+([\w$]+)\s+from\s*(['"])([^'"]+)\2\s*;?/))) to = `const ${f[1]} = ${need(at, f[3])};`; else if ((f = is(/^import\s*(['"])([^'"]+)\1\s*;?/))) to = `${need(at, f[2])};`; else if ((f = is(/^export\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\2\s*;?/))) { const l = list(f[1]), n = `_from${q++}`; to = `const ${n} = ${need(at, f[3], l)};`; for (const [a, as] of l) give(as ?? a, `${n}.${a}`, at); } else if ((f = is(/^export\s*\{([^}]*)\}\s*;?/))) { for (const [a, as] of list(f[1])) give(as ?? a, a, at); } else if ((f = is(/^export\s+(?=(?:async\s+function|function|class)\s+([\w$]+))/))) give(f[1], f[1], at); else if ((f = is(/^export\s+(?=const\s+([\w$]+)\s*=)/))) {
        give(f[1], f[1], at); let k = at + f[0].length, deep = 0; for (; k < code.length; k++) { const c = code[k]; if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) deep--; else if (!deep && c === ';') break; else if (!deep && c === ',') stop(at, 'two names after one `export const`: the second would be lost. One `export const` each'); else if (!deep && c === '\n' && /^\s*(import|export|const|let|var|function|async|class|if|for|while|return)\b/.test(code.slice(k + 1))) break; }
      } else stop(at, `a form of ${m[1]} that tools/lay.mjs does not know (the head of bundle() there says which it knows)`);
      text += s.slice(done, at) + to; done = at + f[0].length;
    }
    out[id] = `// ${short(file)}\nF[${id}] = () => {\n${text + s.slice(done)}\nreturn { ${names.join(', ')} };\n};`; has[id] = gives; open.pop(); return id;
  };
  const id = add(resolve(start)); return `'use strict';\nconst F = [], M = [], R = (i) => (M[i] ??= F[i]());\n${out.join('\n')}\nR(${id});`;
}
export async function lay(out = join(root, 'play.html')) {
  const said = await fetchSounds(root), game = JSON.parse(readFileSync(join(root, 'data', 'game.json'), 'utf8')), list = join(root, 'sounds', 'index.json'), sounds = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}; for (const s of Object.values(sounds)) s.files = s.files.map((f) => `data:audio/ogg;base64,${readFileSync(join(root, 'sounds', f)).toString('base64')}`);
  const safe = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'), page = readFileSync(join(root, 'index.html'), 'utf8').replace(/<script>[\s\S]*?<\/script>\s*/, '').replace('<script type="module" src="src/main.js"></script>', () => `<script>window.PACK = ${safe(JSON.stringify({ game, sounds }))};</script>\n<script>(() => {\n${safe(bundle(join(root, 'src', 'main.js')))}\n})();</script>`).replaceAll('{{GAME}}', () => game.name.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]));
  writeFileSync(out, page); return `${said ? said + '\n' : ''}${out}, ${(statSync(out).size / 1024 / 1024).toFixed(1)} MB: opens with a double click`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const i = process.argv.indexOf('--out'); console.log(await lay(i > 0 ? resolve(process.argv[i + 1]) : undefined)); }
