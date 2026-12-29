// What is kept between two visits: the best so far and the sound's switch. With a version, one step of migration for each, and an unreadable
// save gives nothing rather than a crash. The name of the game is in the key, so concepts on one address do not share a best.
const VERSION = 1, STEPS = { /* 2: (s) => ({ ...s, newField: 0 }) */ };
const memory = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
let store = memory(), key = 'small-2d';
export function setup(win, name) {
  key = 'small-2d.' + String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  try { win.localStorage.setItem('small-2d.try', '1'); store = win.localStorage; } catch { store = memory(); } // a page inside another app may have none
}
export function read() {
  try {
    const r = JSON.parse(store.getItem(key));
    let s = r.state;
    for (let v = r.v; v < VERSION; v++) s = STEPS[v + 1]?.(s) ?? s;
    return s && typeof s === 'object' ? s : {};
  } catch { return {}; }
}
export function write(state) { try { store.setItem(key, JSON.stringify({ v: VERSION, state })); return true; } catch { return false; } }
