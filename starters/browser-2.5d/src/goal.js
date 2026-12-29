/* Goal: what the player is asked to do, one thing, from the idea (or a row of the same form): { kind, what, count, at, seconds, say, won, lost }.
     fell (count of what, a foe's name or body; nothing named: any)    gather (count of what he carries)    reach (a place's name, or metres from the middle)
     last (seconds alive)     seconds with another kind: the time he has
   Goal.make(row); Goal.step(g, dt, s) with s = { felled, all, bag, hero, places, w, h, metre } -> 'won', 'lost' or null, once; Goal.text(g). Loads in Node. */
var Goal = (function () {
  function make(row) { return row ? { row: row, t: 0, have: 0, need: row.kind === 'last' ? row.seconds || 60 : row.kind === 'reach' ? 1 : row.count || 1, done: null } : null; }
  function placeOf(at, s) { return Array.isArray(at) ? { x: s.w / 2 + at[0] * s.metre, y: s.h / 2 + at[1] * s.metre } : (s.places && s.places[at]) || (s.places && s.places.far) || null; }
  function step(g, dt, s) {
    if (!g || g.done) return null; var r = g.row; g.t += dt;
    if (r.kind === 'fell') g.have = r.what ? s.felled[r.what] || s.felled[String(r.what).toLowerCase()] || 0 : s.all; else if (r.kind === 'gather') g.have = s.bag[r.what || 'wood'] || 0; else if (r.kind === 'last') g.have = g.t;
    else if (r.kind === 'reach') { var p = placeOf(r.at, s); g.have = p && Math.hypot(s.hero.x - p.x, (s.hero.y - p.y) / 0.75) < 46 ? 1 : 0; }
    if (s.hero.dead) g.done = 'lost'; else if (g.have >= g.need) g.done = 'won'; else if (r.kind !== 'last' && r.seconds && g.t >= r.seconds) g.done = 'lost';
    return g.done;
  }
  function time(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + sec % 60; }
  function text(g) {                          /* [what is asked, how far he is] */
    if (!g) return null; var r = g.row, how = r.kind === 'last' ? time(g.need - g.t) : r.kind === 'reach' ? '' : Math.min(g.have, g.need) + ' of ' + g.need; if (r.kind !== 'last' && r.seconds) how += (how ? '   ' : '') + time(r.seconds - g.t);
    return [g.done === 'won' ? r.won || 'Done.' : g.done === 'lost' ? r.lost || 'Lost.' : r.say || '', g.done ? '' : how];
  }
  return { make: make, step: step, text: text, placeOf: placeOf };
})();
if (typeof module !== 'undefined') module.exports = Goal;
