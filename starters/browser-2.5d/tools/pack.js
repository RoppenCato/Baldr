// pack: an Art Director's sheet set or a Sound Director's sound set into one script the page loads with a <script> line, so it
// works from file:// (a page opened from disk may not fetch a file beside it; a script and an image load fine).
//   node tools/pack.js sheet  <dir> [--name N]              <dir>/<N>.json + its pictures -> assets/sheets/<N>.js and assets/sheets/<N>/
//   node tools/pack.js sounds <dir>[,<dir>...] --set S [--only a,b,c] [--take 3]   <name>_N.wav|ogg|mp3 and <name>.ogg (a loop) (+ the gains in set.json) -> assets/sounds/<S>.js
//        --take: at most so many variations of each; the starter's own set was made of C:/dev/Baldr/library/sounds/world/... with --take 3
// The sheet script sets window.__SHEETS[N] = { meta, images: { file: path } } (src/sheets.js reads it); the sound script sets
// window.__SFX[S] = { gain: { name: g }, files: { name_1: base64 } } (src/sfx.js reads it; the Survival game's bundles have the same shape).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), args = process.argv.slice(2), what = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
if (what === 'sheet') {
  const dir = args[1]; if (!dir) { console.log('usage: node tools/pack.js sheet <dir> [--name N]'); process.exit(1); }
  const jsons = fs.readdirSync(dir).filter(f => f.endsWith('.json')), name = opt('name', jsons[0] ? jsons[0].replace(/\.json$/, '') : path.basename(dir));
  const jf = path.join(dir, name + '.json'); if (!fs.existsSync(jf)) { console.log('no ' + jf); process.exit(1); }
  const meta = JSON.parse(fs.readFileSync(jf, 'utf8')), out = path.join(root, 'assets', 'sheets', name); fs.mkdirSync(out, { recursive: true });
  const images = {}; let bytes = 0;
  for (const f of fs.readdirSync(dir)) { if (!/\.(png|webp|jpg)$/i.test(f)) continue; fs.copyFileSync(path.join(dir, f), path.join(out, f)); images[f] = 'assets/sheets/' + name + '/' + f; bytes += fs.statSync(path.join(dir, f)).size; }
  fs.writeFileSync(path.join(root, 'assets', 'sheets', name + '.js'), '(window.__SHEETS = window.__SHEETS || {})[' + JSON.stringify(name) + '] = ' + JSON.stringify({ meta, images }) + ';\n');
  console.log('packed ' + name + ': ' + Object.keys(images).length + ' sheet(s), ' + (bytes / 1048576).toFixed(1) + ' MB, clips ' + Object.keys(meta.anims || {}).join(', ') + ' -> assets/sheets/' + name + '.js (add <script src="assets/sheets/' + name + '.js"></script> to index.html before src/game.js)');
} else if (what === 'sounds') {
  const dirs = (args[1] || '').split(',').filter(Boolean), set = opt('set', null), only = opt('only', null), take = Number(opt('take', 99)); if (!dirs.length || !set) { console.log('usage: node tools/pack.js sounds <dir>[,<dir>] --set S [--only a,b]'); process.exit(1); }
  const want = only ? new Set(only.split(',')) : null, files = {}, gain = {}; let bytes = 0;
  for (const d of dirs) {
    let setGain = {}; for (const f of fs.readdirSync(d)) if (f.endsWith('.json')) { try { const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); if (j.sounds) for (const k in j.sounds) if (typeof j.sounds[k].gain === 'number') setGain[k] = j.sounds[k].gain; else if (typeof j.gain === 'number' && j.name) setGain[j.name] = j.gain; } catch (e) {} }
    for (const f of fs.readdirSync(d)) { const m = /^(.+?)(?:_(\d+))?\.(wav|ogg|mp3)$/i.exec(f); if (!m) continue; const nm = m[1], no = m[2] || 1; if ((want && !want.has(nm)) || no > take) continue; const buf = fs.readFileSync(path.join(d, f)); files[nm + '_' + no] = buf.toString('base64'); bytes += buf.length; if (setGain[nm] != null) gain[nm] = setGain[nm]; }
  }
  fs.mkdirSync(path.join(root, 'assets', 'sounds'), { recursive: true });
  fs.writeFileSync(path.join(root, 'assets', 'sounds', set + '.js'), '(window.__SFX = window.__SFX || {})[' + JSON.stringify(set) + '] = ' + JSON.stringify({ gain, files }) + ';\n');
  const names = [...new Set(Object.keys(files).map(f => f.replace(/_\d+$/, '')))];
  console.log('packed ' + set + ': ' + names.length + ' sound(s) (' + names.join(', ') + '), ' + (bytes / 1048576).toFixed(1) + ' MB -> assets/sounds/' + set + '.js (add <script src="assets/sounds/' + set + '.js"></script> to index.html and Sfx.load("assets/sounds/' + set + '.js") in game.js)');
} else { console.log('usage: node tools/pack.js sheet <dir> | sounds <dir> --set S'); process.exit(1); }
