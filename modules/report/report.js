// Reports by voice, for a game that runs in a browser. N (or the round button on a phone) begins, the same again ends: the voice, pictures of the
// game from before and meanwhile, where he stands and what the game knows go into one report. Plain JavaScript, no library.
//
//   import { startReports } from './report.js';
//   const reports = startReports({ canvas: () => renderer.domElement, state: () => ({ p: [x, y, z], yaw, place: 'the harbour' }) });
//
// Nothing goes to any outside service. A report is kept in the browser (IndexedDB) and sent to the game's own dev server when the page itself came from
// this computer or the same home network and that server has report-server.js in it; otherwise the player saves them as one file.
// The microphone is open between the two presses, and while it is tried on the page; never else. README.md says how all of it goes.

const OPTIONS = {
  canvas: () => document.querySelector('canvas'),   // what a picture is taken of (a canvas, or a function that gives it)
  render: null,          // draws the game once, now. Only needed when pictures come out empty (see README.md)
  state: () => ({}),     // what the game knows, plain data: p [x,y,z], yaw, eye, place, doing, board, hp, near [[metres, what]], fps ... anything
  save: null,            // gives the game as it stands, as text: kept beside the report
  key: 'KeyN',           // the code of the key; '' for none
  button: 'touch',       // a round button on the glass: 'touch' (only where there is a finger), true, false
  corner: 'right:12px;top:40%',   // where that button sits
  names: '',             // names out of the game that Whisper should know, "Arla, the Salt Gate, ..."
  game: document.title, version: '',
  url: '/__report',      // the door of report-server.js, on the page's own server only
  before: 8,             // so many pictures from before the press, one a second (half as many on a phone); 0 for none
  meanwhile: 2.5,        // seconds between two pictures while he speaks
  long: 180,             // nobody speaks longer than this, in seconds
  feed: null,            // for tests: a function that gives a MediaStream instead of the microphone
  quiet: false,          // for tests: nothing on the glass
};
const DEAF = 0.012;      // as loud as the noise of a microphone nobody speaks into
const SAYS = { new: 'Not read yet', read: 'On the list', mended: 'Mended: look again', asked: 'A question for you', good: 'Good now', again: 'Not right yet' };

export function startReports(options = {}) {
  const o = { ...OPTIONS, ...options };
  const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches;
  const small = touch ? 360 : 540, keep = touch ? Math.ceil(o.before / 2) : o.before;
  const began = performance.now();
  const clock = () => Math.round((performance.now() - began) / 10) / 100;
  const keys = [], trail = [], faults = [], ring = [];
  let now = null, busy = false, stopped = false, server = null, level = 0, trying = null, worst = 0, last = performance.now(), fps = 60;
  let mic = read('report-mic') || '';

  // ------------------------------------------------ what is remembered all the while

  const onKey = (e) => {
    if (e.repeat) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '') || e.target?.isContentEditable || e.composedPath?.()[0]?.tagName === 'TEXTAREA';
    if (!typing) note(e.code);
    if (o.key && e.code === o.key && !typing && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); turn(); }
  };
  const onDown = (e) => note(e.pointerType === 'touch' ? `touch ${Math.round(e.clientX)},${Math.round(e.clientY)}` : ['left', 'middle', 'right'][e.button] || 'button');
  const note = (what) => { keys.push([clock(), what]); if (keys.length > 40) keys.shift(); };
  const fault = (what, where) => {
    const was = faults.find((f) => f.what === what && f.where === where);
    if (was) was.n++; else if (faults.length < 100) faults.push({ what, where, n: 1, t: clock() });
  };
  const onError = (e) => fault(String(e.message || e.error), `${(e.filename || '').split('/').pop()}:${e.lineno || 0}`);
  const onReject = (e) => fault(String(e.reason?.message || e.reason), String(e.reason?.stack || '').split('\n')[1]?.trim() || 'a promise');
  const says = console.error;
  console.error = (...a) => { fault(a.map((x) => x?.message || String(x)).join(' ').slice(0, 400), 'console.error'); says.apply(console, a); };
  addEventListener('keydown', onKey, true);
  addEventListener('pointerdown', onDown, true);
  addEventListener('error', onError);
  addEventListener('unhandledrejection', onReject);

  const each = setInterval(() => {      // his way, four times a second
    if (document.hidden) return;
    const s = state();
    if (Array.isArray(s.p)) { trail.push([clock(), ...s.p.map(round), round(s.yaw ?? 0), s.hp ?? null]); if (trail.length > 60) trail.shift(); }
  }, 250);
  const pictures = keep > 0 ? setInterval(async () => {
    if (now || document.hidden || busy) return;
    const c = await picture(small);
    if (c && !now) { ring.push(c); if (ring.length > keep) ring.shift(); }
  }, 1000) : 0;
  (function frame(t) {
    if (stopped) return;
    const d = t - last; last = t;
    if (d > 0 && d < 2000) { fps += (1000 / d - fps) * 0.05; worst = Math.max(d, worst * 0.997); }
    requestAnimationFrame(frame);
  })(performance.now());

  function state() { try { return o.state() || {}; } catch (e) { return { broken: String(e) }; } }

  // ------------------------------------------------ pictures

  /** The game as it is on the glass, drawn over into a canvas of its own. Asked for between two frames, it runs after the game has drawn the next one and before the browser clears it. */
  function picture(high = 0) {
    return new Promise((done) => requestAnimationFrame(() => {
      const from = typeof o.canvas === 'function' ? o.canvas() : o.canvas;
      if (!from || !from.width) return done(null);
      if (o.render) try { o.render(); } catch { /* the picture is taken as it is */ }
      const k = high ? Math.min(1, high / from.height) : 1;
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(from.width * k)); c.height = Math.max(1, Math.round(from.height * k));
      try { c.getContext('2d').drawImage(from, 0, 0, c.width, c.height); done(c); } catch { done(null); }
    }));
  }
  const jpg = (c) => new Promise((done) => c ? c.toBlob(done, 'image/jpeg', 0.86) : done(null));

  // ------------------------------------------------ the voice

  async function listen() {
    if (o.feed) return o.feed();
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('The microphone works only on https or on this computer itself');
    const how = { echoCancellation: false, noiseSuppression: true, autoGainControl: true };
    if (mic) how.deviceId = { ideal: mic };
    return navigator.mediaDevices.getUserMedia({ audio: how });
  }

  /** How loud a stream is, 0 to 1, told sixty times a second to f. Gives what ends it. */
  function meter(stream, f) {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.resume?.();
    const a = ac.createAnalyser(); a.fftSize = 1024;
    ac.createMediaStreamSource(stream).connect(a);      // to nowhere else: he is never heard in his own speakers
    const b = new Float32Array(a.fftSize);
    const t = setInterval(() => { a.getFloatTimeDomainData(b); let top = 0; for (const x of b) top = Math.max(top, Math.abs(x)); f(top); }, 16);
    return () => { clearInterval(t); ac.close(); };
  }

  /** What was recorded as 16 kHz, one channel, 16 bits: what Whisper reads without any help. Null if this browser cannot. */
  async function wav(blob) {
    try {
      const ac = new OfflineAudioContext(1, 16000, 16000);
      const a = await ac.decodeAudioData(await blob.arrayBuffer());
      const r = new OfflineAudioContext(1, Math.max(1, Math.ceil(a.duration * 16000)), 16000);
      const s = r.createBufferSource(); s.buffer = a; s.connect(r.destination); s.start();
      const x = (await r.startRendering()).getChannelData(0);
      const v = new DataView(new ArrayBuffer(44 + x.length * 2));
      const w = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
      w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true);
      for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
      return new Blob([v], { type: 'audio/wav' });
    } catch { return null; }
  }

  // ------------------------------------------------ begun and ended

  async function turn() {
    if (busy) return;
    busy = true;
    try { await (now ? end() : begin()); } catch (e) { tell(String(e.message || e), 6); now = null; } finally { busy = false; }
  }

  async function begin() {
    untry();
    const d = new Date(), two = (n) => String(n).padStart(2, '0');
    const id = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}_${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`;
    const r = { t0: performance.now(), loud: 0, files: {}, parts: [], shots: [...ring], n: 0, off: [], d: { id, state: 'new', words: null, game: o.game, version: String(o.version),
      when: `${id.slice(0, 10)} ${id.slice(11).replaceAll('-', ':')}`, size: [innerWidth, innerHeight], ratio: devicePixelRatio, agent: navigator.userAgent, names: o.names, page: location.pathname,
      fps: Math.round(fps), worst: Math.round(worst), ...state(), trail: trail.slice(), keys: keys.slice(), faults: faults.slice(-20) } };
    ring.length = 0;
    now = r;
    show();
    picture().then(jpg).then((b) => { if (b) r.files['at.jpg'] = b; });
    if (o.save) try { r.files['now.save'] = new Blob([String(o.save())]); } catch { /* a report without a save is still one */ }
    try {
      const s = await listen();
      if (now !== r) return s.getTracks().forEach((t) => t.stop());
      r.stream = s;
      r.off.push(meter(s, (v) => { level = Math.max(v, level * 0.9); r.loud = Math.max(r.loud, v); }));
      const kind = ['audio/webm;codecs=opus', 'audio/mp4', ''].find((k) => !k || MediaRecorder.isTypeSupported(k));
      r.rec = new MediaRecorder(s, kind ? { mimeType: kind, audioBitsPerSecond: 48000 } : {});
      r.rec.ondataavailable = (e) => { if (e.data.size) r.parts.push(e.data); };
      r.rec.start(1000);
    } catch (e) { r.dumb = e.name === 'NotAllowedError' ? 'The microphone was not allowed' : e.name === 'NotFoundError' ? 'There is no microphone' : String(e.message || e); }
    r.t0 = performance.now();
    const more = setInterval(async () => { const n = ++r.n; const b = await jpg(await picture(small)); if (b && r.n <= 72) r.files[`while_${String(n).padStart(2, '0')}.jpg`] = b; }, o.meanwhile * 1000);
    const most = setTimeout(() => now === r && turn(), o.long * 1000);
    r.off.push(() => { clearInterval(more); clearTimeout(most); });
    show();
  }

  async function end() {
    const r = now;
    const seconds = (performance.now() - r.t0) / 1000;
    const last = jpg(await picture());
    if (r.rec && r.rec.state !== 'inactive') await new Promise((done) => { r.rec.onstop = done; r.rec.stop(); });
    r.stream?.getTracks().forEach((t) => t.stop());      // the microphone is shut
    r.off.forEach((f) => f());
    now = null; level = 0;
    const b = await last; if (b) r.files['end.jpg'] = b;
    for (let i = 0; i < r.shots.length; i++) { const q = await jpg(r.shots[i]); if (q) r.files[`before_${r.shots.length - i}.jpg`] = q; }
    if (r.parts.length) {
      const raw = new Blob(r.parts, { type: r.rec.mimeType });
      const w = await wav(raw);
      r.files[w ? 'voice.wav' : raw.type.includes('mp4') ? 'voice.mp4' : 'voice.webm'] = w || raw;
    }
    Object.assign(r.d, { seconds: round(seconds), loud: round(r.loud, 1000), after: state() });
    const deaf = r.dumb || r.loud < DEAF;
    if (deaf) r.d.words = '';
    if (deaf && !o.quiet) { r.d.words = await ask(r.dumb || 'The microphone heard nothing.'); r.d.typed = !!r.d.words; }
    await put({ id: r.d.id, d: r.d, files: r.files, sent: false });
    tell(await send() ? (deaf ? 'Kept.' : 'Kept. It is being written out') : 'Kept in this browser', 3);
    if (!deaf && server) heard(r.d.id);
  }

  // ------------------------------------------------ where they lie: this browser

  const db = new Promise((ok, no) => {
    const q = indexedDB.open('reports', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('r', { keyPath: 'id' });
    q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
  });
  db.catch(() => {});
  const with_ = async (mode, f) => { const t = (await db).transaction('r', mode); const q = f(t.objectStore('r')); return new Promise((ok, no) => { t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
  const put = (r) => with_('readwrite', (s) => s.put(r));
  const drop = (id) => with_('readwrite', (s) => s.delete(id));
  const all = async () => (await with_('readonly', (s) => s.getAll())).sort((a, b) => a.id < b.id ? 1 : -1);

  // ------------------------------------------------ and the game's own server, never another

  /** This computer or the home network: nowhere else is a report ever sent. */
  function home() {
    const h = location.hostname;
    return /^https?:$/.test(location.protocol) && (/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(h) || /\.(localhost|local)$/.test(h));
  }
  const door = (path, how = {}) => fetch(new URL(o.url + path, location.origin), { ...how, mode: 'same-origin', redirect: 'error', headers: { 'x-report': '1' } });
  async function knock() {
    if (!home()) return server = null;
    try { const a = await door('/'); server = a.ok && (await a.json()).reports ? true : null; } catch { server = null; }
    return server;
  }
  /** Sends what has not been sent. True if there is a server and it has them all. */
  async function send() {
    if (!await knock()) return false;
    try {
      for (const r of await all()) {
        if (r.sent) continue;
        for (const [name, b] of Object.entries(r.files)) if (!(await door(`/${r.id}/${name}`, { method: 'PUT', body: b })).ok) return false;
        if (!(await door(`/${r.id}/report.json`, { method: 'PUT', body: JSON.stringify(r.d) })).ok) return false;      // last: then it is whole
        r.sent = true; r.files = r.files['end.jpg'] ? { 'end.jpg': r.files['end.jpg'] } : {};      // the server has the rest
        await put(r);
      }
      return true;
    } catch { return false; }
  }
  /** Waits for what Whisper made of it. */
  async function heard(id) {
    for (let i = 0; i < 90 && !stopped; i++) {
      await new Promise((f) => setTimeout(f, 2000));
      let d; try { d = await (await door(`/${id}/report.json`)).json(); } catch { return; }
      if (d.words == null && !d.nowhisper) continue;
      if (d.words) tell(`Heard: “${d.words.length < 170 ? d.words : d.words.slice(0, 168) + '…'}”`, 7);
      else if (!d.nowhisper) tell('Kept, but no words could be made out', 5);
      if (page) fill();
      return;
    }
  }
  async function fresh() {      // what has been answered on the server since
    if (!await knock()) return;
    for (const r of await all()) {
      if (!r.sent) continue;
      try { const a = await door(`/${r.id}/report.json`); if (a.ok) { r.d = await a.json(); await put(r); } else if (a.status === 404) await drop(r.id); } catch { return; }
    }
  }
  async function mark(id, to) {      // "good" and "again" are the player's to say
    const r = (await all()).find((q) => q.id === id);
    if (!r) return;
    r.d.state = to; await put(r);
    if (r.sent && server) await door(`/${id}/state`, { method: 'PUT', body: to });
  }

  /** Those no server has yet, as one file: python reports.py take <file> lays them where the others lie. */
  async function file() {
    const L = [];
    for (const r of await all()) {
      if (r.sent) continue;
      const f = {};
      for (const [n, b] of Object.entries(r.files)) f[n] = await new Promise((ok) => { const q = new FileReader(); q.onload = () => ok(q.result.split(',')[1]); q.readAsDataURL(b); });
      L.push({ id: r.id, d: r.d, files: f });
    }
    return new Blob([JSON.stringify({ reports: 1, game: o.game, list: L })], { type: 'application/json' });
  }
  async function saveFile() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await file());
    a.download = `reports-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ------------------------------------------------ on the glass. Its looks can be set from the game's own CSS: --report-back, --report-ink, --report-edge, --report-font

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{all:initial} *{box-sizing:border-box;margin:0}
    .m,.p,.b{font:500 16px/1.4 var(--report-font,system-ui,sans-serif);color:var(--report-ink,#f3ead8)}
    .m{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:min(680px,92vw);padding:8px 16px;border-radius:10px;background:var(--report-back,#1b1714e0);
      border:1px solid var(--report-edge,#ffffff2e);display:flex;gap:12px;align-items:center;text-align:left} .m[hidden],.p[hidden]{display:none}
    .d{flex:none;width:12px;height:12px;border-radius:50%;background:#e2432f;box-shadow:0 0 0 calc(var(--l,0)*10px) #e2432f55} .w{color:#ff9c86}
    .b{position:absolute;${o.corner};width:52px;height:52px;border-radius:50%;pointer-events:auto;border:1px solid var(--report-edge,#ffffff40);background:var(--report-back,#1b1714b0);touch-action:manipulation;padding:0;opacity:.8}
    .b svg{display:block;margin:auto} .b.on{background:#a92c1c;opacity:1}
    .p{position:absolute;inset:0;margin:auto;width:min(760px,96vw);height:min(720px,92vh);pointer-events:auto;background:var(--report-back,#1b1714f5);border:1px solid var(--report-edge,#ffffff2e);border-radius:14px;
      padding:20px;display:flex;flex-direction:column;gap:14px} h2{font-size:22px;font-weight:700} .l{overflow:auto;flex:1;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain}
    button.c{font:inherit;font-size:15px;color:inherit;background:#ffffff14;border:1px solid var(--report-edge,#ffffff2e);border-radius:8px;padding:7px 13px;min-height:38px;cursor:pointer} button.c:hover{background:#ffffff26} .c.on{background:#a92c1c}
    .r{display:flex;gap:8px;flex-wrap:wrap;align-items:center} .o{display:grid;grid-template-columns:128px 1fr;gap:12px} .o img{width:128px;border-radius:6px;display:block} .s{font-size:14px;opacity:.75} .a{color:#ffd98a}
    .v{height:12px;flex:1;min-width:120px;border-radius:6px;background:#0006;overflow:hidden} .v i{display:block;height:100%;width:calc(var(--l,0)*100%);background:#8fc46c}
    textarea{width:100%;height:110px;font:inherit;color:inherit;background:#0005;border:1px solid var(--report-edge,#ffffff40);border-radius:8px;padding:10px;resize:none}
    @media(max-width:520px){.o{grid-template-columns:84px 1fr}.o img{width:84px}}
  </style><div class="m" hidden role="status"></div><div class="p" hidden role="dialog"></div>`;
  const bar = root.querySelector('.m'), page = root.querySelector('.p');
  let round_ = null, told = 0;
  if (!o.quiet) {
    (document.body || document.documentElement).append(host);
    if (o.button === true || o.button === 'touch' && touch) {
      round_ = document.createElement('button');
      round_.className = 'b'; round_.setAttribute('aria-label', 'Tell what you see');
      round_.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
      round_.onclick = turn;
      root.append(round_);
    }
    for (const k of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'click', 'keydown', 'keyup', 'wheel'])      // a press on the page is no press in the game
      host.addEventListener(k, (e) => { if (!(k.startsWith('key') && !typingIn())) e.stopPropagation(); }, { passive: true });
  }
  const typingIn = () => root.activeElement?.tagName === 'TEXTAREA';
  const keyName = o.key.replace(/^Key|^Digit/, '');

  function show() {
    if (o.quiet) return;
    round_?.classList.toggle('on', !!now);
    if (!now) { if (!told) bar.hidden = true; return; }
    told = 0;
    bar.hidden = false;
    bar.innerHTML = '<span class="d"></span><b></b><span class="t"></span>';
    const r = now, [dot, sec, t] = bar.children;
    const tick = () => {
      if (now !== r) return;
      const s = Math.floor((performance.now() - r.t0) / 1000), deaf = r.dumb || s > 3 && r.loud < DEAF;
      sec.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      dot.style.setProperty('--l', Math.min(1, Math.sqrt(level) * 1.25));
      t.textContent = r.dumb ? `${r.dumb}. End it and write instead` : deaf ? 'It hears nothing. Another microphone?' : round_ && !matchMedia('(pointer: fine)').matches ? 'Press again when you have said it' : `${keyName} ends it`;
      t.className = deaf ? 't w' : 't';
      requestAnimationFrame(tick);
    };
    tick();
  }
  function tell(x, s) {
    if (o.quiet) return;
    const mine = ++told_n; told = 1;
    bar.hidden = false; bar.textContent = x;
    setTimeout(() => { if (mine === told_n && !now) { told = 0; bar.hidden = true; } }, s * 1000);
  }
  let told_n = 0;

  /** No voice came: he may write it. */
  function ask(why) {
    return new Promise((done) => {
      page.hidden = false;
      page.innerHTML = '<h2></h2><textarea></textarea><div class="r"><button class="c on">Keep it</button><button class="c">Keep the pictures only</button></div>';
      page.children[0].textContent = `${why} Write it instead:`;
      const box = page.children[1], [a, b] = page.children[2].children;
      const shut = (x) => { page.hidden = true; page.innerHTML = ''; done(x); };
      a.onclick = () => shut(box.value.trim()); b.onclick = () => shut('');
      document.exitPointerLock?.();
      box.focus();
    });
  }

  function untry() { trying?.(); trying = null; }
  async function tryIt() {
    untry();
    try {
      const s = await listen();
      const el = page.querySelector('.v');
      const off = meter(s, (v) => { level = Math.max(v, level * 0.92); el?.style.setProperty('--l', Math.min(1, Math.sqrt(level) * 1.25)); });
      const t = setTimeout(() => untry(), 12000);
      trying = () => { clearTimeout(t); off(); s.getTracks().forEach((q) => q.stop()); el?.style.setProperty('--l', 0); };
      await mics();
    } catch (e) { tell(String(e.message || e), 5); }
  }
  async function mics() {
    const where = page.querySelector('.mics');
    if (!where || !navigator.mediaDevices?.enumerateDevices) return;
    const L = (await navigator.mediaDevices.enumerateDevices()).filter((q) => q.kind === 'audioinput' && q.label && q.deviceId !== 'communications');      // they have names only once the microphone has been allowed
    where.replaceChildren(...L.map((q) => { const b = chip(q.deviceId === 'default' ? 'The one the computer has chosen' : q.label.slice(0, 44), () => { mic = q.deviceId; write('report-mic', mic); tryIt(); }); b.classList.toggle('on', (mic || 'default') === q.deviceId); return b; }));
  }
  const chip = (t, f) => { const b = document.createElement('button'); b.className = 'c'; b.textContent = t; b.onclick = f; return b; };

  /** The page: the microphone, and all he has told of. */
  async function open() {
    document.exitPointerLock?.();
    if (round_) round_.style.display = 'none';
    page.hidden = false;
    page.innerHTML = '<div class="r"><h2 style="flex:1">Reports</h2></div><p class="s"></p><div class="r mics"></div><div class="r tr"><div class="v"><i></i></div></div><div class="l"></div>';
    page.children[0].append(chip('Save them as one file', saveFile), chip('Close', close));
    page.children[1].textContent = `${touch ? 'Press the round button' : keyName}, say what you see, and press again. The game goes on meanwhile. Nothing leaves this computer but to the game's own server at home.`;
    page.querySelector('.tr').prepend(chip('Try the microphone', tryIt));
    mics();
    await fill();
    await fresh();
    if (!page.hidden) await fill();
  }
  function close() { untry(); page.hidden = true; page.innerHTML = ''; if (round_) round_.style.display = ''; }
  async function fill() {
    const l = page.querySelector('.l');
    if (!l) return;
    const L = await all();
    l.replaceChildren(...L.map((r) => {
      const e = document.createElement('div'); e.className = 'o';
      const pic = r.files['at.jpg'] || r.files['end.jpg'], img = document.createElement(pic ? 'img' : 'span');
      if (pic) { img.src = URL.createObjectURL(pic); img.onload = () => URL.revokeObjectURL(img.src); }
      const t = document.createElement('div');
      const line = (x, c) => { const p = document.createElement('p'); p.textContent = x; p.className = c || ''; t.append(p); };
      line(`${SAYS[r.d.state] || r.d.state} · ${r.d.when.slice(0, 16)}${r.d.place ? ' · ' + r.d.place : ''}${r.sent ? '' : ' · only in this browser'}`, 's');
      line(r.d.words == null ? (r.sent ? 'Not written out yet.' : `${Math.round(r.d.seconds || 0)} seconds of voice.`) : r.d.words || 'No words in it, only pictures.');
      if (r.d.answer) line(r.d.answer, 'a');
      const b = document.createElement('div'); b.className = 'r'; t.append(b);
      if (['mended', 'asked'].includes(r.d.state)) b.append(chip('It is good', () => mark(r.id, 'good').then(fill)), chip('Not yet', () => mark(r.id, 'again').then(fill)));
      b.append(chip('Throw away', () => drop(r.id).then(fill)));
      e.append(img, t);
      return e;
    }));
    if (!L.length) l.textContent = 'Nothing told yet.';
  }

  send();      // those of an earlier time that were told where no server was
  return {
    turn, open, close, all, file, saveFile, send, mark, note, fault,
    get now() { return now; }, get server() { return !!server; }, get isOpen() { return !page.hidden; },
    stop() {
      stopped = true; clearInterval(each); clearInterval(pictures); untry();
      now?.stream?.getTracks().forEach((t) => t.stop()); now?.off.forEach((f) => f()); now = null;
      removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', onDown, true); removeEventListener('error', onError); removeEventListener('unhandledrejection', onReject);
      console.error = says; host.remove();
    },
  };
}

const round = (x, k = 100) => typeof x === 'number' ? Math.round(x * k) / k : x;
function read(k) { try { return localStorage.getItem(k); } catch { return null; } }
function write(k, v) { try { localStorage.setItem(k, v); } catch { /* a private window */ } }
