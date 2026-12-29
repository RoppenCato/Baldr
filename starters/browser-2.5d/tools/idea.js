// The idea in data/game.json written into data/game.js, which the page loads: a page opened from disk may not read a .json. Run by npm start
// and npm test, and by hand after a change (node tools/idea.js). A piece of music the idea asks for and the game has not is fetched from
// Baldr's library when it is on this computer.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), from = path.join(root, 'data', 'game.json'), to = path.join(root, 'data', 'game.js');
function text() { return '/* Made by tools/idea.js from data/game.json: change that one. */\nvar IDEA = ' + JSON.stringify(JSON.parse(fs.readFileSync(from, 'utf8')), null, 2) + ';\n'; }
if (require.main === module) {
  const now = fs.existsSync(to) ? fs.readFileSync(to, 'utf8') : '', t = text(); if (now !== t) { fs.writeFileSync(to, t); console.log('data/game.js written anew from data/game.json'); }
  const m = (JSON.parse(fs.readFileSync(from, 'utf8')).sound || {}).music, LIB = [path.join(root, '..', '..', 'library', 'sounds', 'music', 'songs'), 'C:/dev/Baldr/library/sounds/music/songs'], out = path.join(root, 'assets', 'music', m + '.ogg');
  if (m && /^[a-z_]+$/.test(m) && !fs.existsSync(out)) { const f = LIB.map(d => path.join(d, m + '.ogg')).find(p => fs.existsSync(p)); if (f) { fs.copyFileSync(f, out); console.log('music "' + m + '" taken from ' + f); } else console.log('no music "' + m + '" in the library: the game goes on without'); }
}
module.exports = { text, to };
