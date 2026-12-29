/* Log: what went wrong, and what each second of play cost, so that "it got laggy" is not a guess. Log.err(where, error) keeps every
   fault (the page's own, a promise's, a picture's) in Log.errText(); each second writes a line to Log.frameText(); a picture over
   RULES.log.spikeMs writes one at once. The menu saves both as text files; the last lines stay in the browser's storage, so a page that
   died keeps its trail. The same as starters/browser-2.5d. Loads in Node. */
var Log = (function () {
  const errs = [], frames = [], told = {}; let n = 0, keep = 1200, spike = 50, storage = null, state = () => '', onErr = null, keyName = 'game.errors', sec = null;
  const push = (a, s) => { a.push(s); if (a.length > keep) a.splice(0, a.length - keep); }, stamp = () => new Date().toISOString().slice(11, 19), now = () => { try { return state(); } catch (e) { return ''; } };
  const parts = (p, k) => Object.keys(p).map((q) => q + ' ' + (p[q] / (k || 1)).toFixed(1)).join(' ');
  function err(where, e) {
    const msg = where + ': ' + (e && e.message ? e.message : String(e)), st = e && e.stack ? String(e.stack).split('\n').slice(1, 4).map((l) => l.trim()).join(' < ') : ''; n++; told[msg] = (told[msg] || 0) + 1;
    if (told[msg] > 3) return;                /* a fault in each picture is told three times, not a thousand */
    push(errs, stamp() + ' ' + msg + (st ? ' [' + st + ']' : '') + ' | ' + now()); try { if (storage) storage.setItem(keyName, errs.slice(-200).join('\n')); } catch (x) { /* storage full or shut: the page's own list stands */ } if (onErr) onErr(msg); if (typeof console !== 'undefined' && storage) console.error(msg, st);
  }
  function note(s) { push(errs, stamp() + ' note: ' + s); }
  function frame(ms, p) {
    const t = Date.now(); if (!sec) sec = { t: t, count: 0, sum: 0, worst: 0, p: {} }; sec.count++; sec.sum += ms; sec.worst = Math.max(sec.worst, ms); for (const k in p) sec.p[k] = (sec.p[k] || 0) + p[k];
    if (ms > spike) push(frames, stamp() + ' SPIKE ' + ms.toFixed(0) + ' ms | ' + parts(p) + ' | ' + now());
    if (t - sec.t >= 1000) { push(frames, stamp() + ' pictures ' + sec.count + ' average ' + (sec.sum / sec.count).toFixed(1) + ' ms, worst ' + sec.worst.toFixed(0) + ' ms | ' + parts(sec.p, sec.count) + ' | ' + now()); sec = null; }
  }
  function install(w, store, rules, key) { storage = store; keep = rules.keep; spike = rules.spikeMs; keyName = key || keyName; w.addEventListener('error', (e) => err('error', e.error || e.message)); w.addEventListener('unhandledrejection', (e) => err('promise', e.reason)); }
  function download(name, txt) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  return { err: err, note: note, frame: frame, install: install, download: download, state: (f) => { state = f; }, onError: (f) => { onErr = f; }, errText: () => errs.join('\n'), frameText: () => frames.join('\n'), count: () => n };
})();
if (typeof module !== 'undefined') module.exports = Log;
