/* The tests (npm test): each file in tests/ gets `ok(what, true or false, more)`; a line with !! is a fault, and the last line says how
   many. They run in Node without a page.   node tests/run.js [stage play ...]: only these files. */
const fs = require('fs'), path = require('path'), want = process.argv.slice(2); let n = 0, bad = 0;
const ok = (what, good, more) => { n++; if (good) return; bad++; console.log('!! ' + what + (more === undefined ? '' : ': ' + (typeof more === 'string' ? more : JSON.stringify(more)))); };
for (const f of fs.readdirSync(__dirname).filter((q) => q.endsWith('.js') && q !== 'run.js' && (!want.length || want.includes(q.slice(0, -3))))) {
  const n0 = n, b0 = bad, t0 = Date.now(); let said = ''; try { said = require(path.join(__dirname, f))(ok) || ''; } catch (e) { bad++; console.log('!! ' + f + ' broke off: ' + e.stack); }
  console.log(f.slice(0, -3).padEnd(8) + String(n - n0).padStart(4) + ' checks, ' + (bad - b0 ? (bad - b0) + ' wrong' : 'all right') + ', ' + (Date.now() - t0) + ' ms' + (said ? '. ' + said : ''));
}
console.log(bad ? '!! ' + bad + ' of ' + n + ' wrong' : 'all ' + n + ' checks right'); process.exit(bad ? 1 : 0);
