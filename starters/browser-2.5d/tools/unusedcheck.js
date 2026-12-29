// Functions that nothing names a second time in the whole page: what a change left behind (from Skargard, where a cleanup takes them out).
//   node tools/unusedcheck.js           prints them; it never fails, for a game that grows may name one tomorrow. A module's own door (what it returns) counts as a
//                                       name only when another file, a test or a tool uses it: "door" lines are what no one has come in by yet.
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), list = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f);
const plain = t => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|\s)\/\/[^\n]*/g, ' '), src = list('src'), text = {}, count = (t, n) => (t.match(new RegExp('(^|[^\\w$])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g')) || []).length;
src.forEach(f => { text[f] = plain(read(f)); }); const all = src.map(f => text[f]).join('\n'), outside = list('tests').concat(list('tools')).map(read).join('\n'), dead = [], doors = [];
for (const f of src) { for (const n of new Set([...text[f].matchAll(/function\s*\*?\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]))) if (count(text[f], n) < 2) dead.push(f + ' ' + n);
  const mod = (/^var ([A-Z]\w*) = \(function/m.exec(text[f]) || [])[1], out = text[f].slice(text[f].lastIndexOf('\n  return {')); if (mod) for (const m of out.matchAll(/([A-Za-z_]\w*):/g)) if (!new RegExp('\\b' + mod + '\\.' + m[1] + '\\b').test(all + outside)) doors.push(mod + '.' + m[1]); }
console.log(dead.length ? 'never called: ' + dead.join(', ') : 'every function is called'); if (doors.length) console.log('doors no one uses: ' + doors.join(', '));
