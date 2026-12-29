/* Save: what stays between two visits: the settings, and the best time of each level. It has a version: when the shape of what is saved
   changes, raise RULES.save.version and write the one step that mends an old save (migrate: { 2: (s) => s }). A save that cannot be read
   is left out, never a crash. A game with places and things to keep: see C:/dev/Baldr/starters/browser-2.5d/src/save.js (files, layouts). */
var Save = (function () {
  let S = { storage: null, key: 'game.save', version: 1, migrate: {} }, why = '';
  function setup(o) { S = Object.assign({ storage: null, key: 'game.save', version: 1, migrate: {} }, o); }
  function write(state) { try { S.storage.setItem(S.key, JSON.stringify({ v: S.version, state: state })); return true; } catch (e) { why = 'cannot write: ' + e.message; return false; } }
  function read() {
    let r = null; try { r = JSON.parse(S.storage.getItem(S.key)); } catch (e) { why = 'the save cannot be read'; return null; }
    if (!r || typeof r !== 'object' || !r.state) { why = r ? 'not a save' : 'no save'; return null; } let v = r.v || 1, s = r.state;
    if (v > S.version) { why = 'the save is from a newer version'; return null; } while (v < S.version) { v++; if (S.migrate[v]) s = S.migrate[v](s) || s; } why = ''; return s;
  }
  return { setup: setup, write: write, read: read, why: () => why };
})();
if (typeof module !== 'undefined') module.exports = Save;
