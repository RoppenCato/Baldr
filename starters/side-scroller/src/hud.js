/* Hud: everything that is words and buttons, as a page over the picture: the name of the game, his health, the goal, the menu, the end, the
   fingers' buttons. The look is in style.css; its colours come from the idea's own palette (--hot, --deep, --pale). Hud.make(idea, P, on)
   once, on: { start, again, next, go, set }; then Hud.show('title' | 'play' | 'menu' | 'end'), Hud.tick(p). In the page only. */
var Hud = (function () {
  const $ = (id) => document.getElementById(id), el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  let idea = null, on = null, last = {}, now = 'title';
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const KEYS = { arrows: [['run', '←', '→'], ['climb', '↑', '↓'], ['jump', 'D'], ['strike', 'A']], wasd: [['run', 'A', 'D'], ['climb', 'W', 'S'], ['jump', 'Space'], ['strike', 'J']] };

  function make(I, P, o, ladders) {
    idea = I; on = o; const r = document.documentElement.style, hot = I.hero.tint; r.setProperty('--hot', Look.mix(hot, '#ffffff', Look.grey(hot) < 0.35 ? 0.28 : 0.08)); r.setProperty('--deep', Look.mix(P.shade(P.soil, 0.8), '#17131c', 0.55)); r.setProperty('--pale', Look.mix(P.light, '#ffffff', 0.72)); r.setProperty('--sun', Look.mix(P.light, '#ffb648', 0.35));
    document.title = I.name; $('name').textContent = I.name; $('line').textContent = I.line; $('say').textContent = I.goal.say; keys(ladders); last = {};
    if (I.name.length > 16) $('name').classList.add('long'); $('go').onclick = () => on.start(); $('again').onclick = () => on.again(); $('next').onclick = () => on.next(); $('gear').onclick = () => on.menu(); $('back').onclick = () => on.menu(); $('fresh').onclick = () => on.again();
  }
  function keys(ladders) { const box = $('keys'); box.textContent = ''; for (const [what, ...k] of KEYS[Input.layout()]) { if ((what === 'climb' && !ladders) || (what === 'strike' && !idea.can.strike)) continue; const g = el('span', 'key'); k.forEach((q) => g.append(el('kbd', '', q))); g.append(el('i', '', what === 'strike' && RULES.weapons[idea.hero.weapon].speed ? 'shoot' : what)); box.append(g); } }
  function chips(set, admin) {                /* each choice stands there at once and is taken by one press */
    const box = $('chips'); box.textContent = ''; const row = (label, list) => { const q = el('div', 'row'); q.append(el('span', 'label', label)); for (const [txt, is, f] of list) { const b = el('button', 'chip' + (is ? ' is' : ''), txt); b.onclick = () => { f(); chips(on.settings(), admin); }; q.append(b); } box.append(q); };
    row('Sound', [['on', set.sound, () => on.set('sound', true)], ['off', !set.sound, () => on.set('sound', false)]]); row('Music', [['on', set.music, () => on.set('music', true)], ['off', !set.music, () => on.set('music', false)]]);
    if (!Input.touched) row('Keys', [['arrows, D, A', set.hands === 'arrows', () => on.set('hands', 'arrows')], ['W A S D, space', set.hands === 'wasd', () => on.set('hands', 'wasd')]]); if (admin) row('For the maker', [['save the logs', false, () => on.logs()]]);
  }
  function show(what, o) {
    now = what; document.body.dataset.state = what; if (what === 'menu') chips(on.settings(), o && o.admin);
    if (what === 'end') { $('word').textContent = o.word; $('how').textContent = o.how; $('best').textContent = o.best || ''; $('next').hidden = !o.next; $('again').textContent = o.won ? 'Once more' : 'Again'; document.body.dataset.won = o.won ? '1' : '0'; }
  }
  function tick(p, left) {                    /* only what has changed is written: a page that is laid out anew each picture is slow */
    const set = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } }, h = p.hero, G = p.idea.goal, W = p.rules.weapons[h.weapon];
    set('hp', Math.round(h.hp / h.hpMax * 200) / 2, (v) => { $('hp').style.transform = 'scaleX(' + v / 100 + ')'; $('ghost').style.transform = 'scaleX(' + v / 100 + ')'; $('life').dataset.low = v < 30 ? 1 : 0; });
    const many = p.things.filter((q) => q.kind === 'thing').length, sure = G.count > 0 && p.have >= G.count, of = sure && G.kind === 'gather' ? many : G.count; set('say', sure && G.then ? G.then : G.say, (v) => { $('say').textContent = v; });   /* enough: what to do now; and what more there is still counts */
    set('goal', G.count ? Math.min(p.have, of) + ' / ' + of : '', (v) => { $('count').textContent = v; if (v && p.have) { $('count').classList.remove('pop'); void $('count').offsetWidth; $('count').classList.add('pop'); } });
    set('time', left === null ? '' : clock(Math.ceil(left)), (v) => { $('time').textContent = v; $('time').dataset.low = left !== null && left < 11 ? 1 : 0; }); set('rounds', W.rounds ? h.rounds : -1, (v) => { $('rounds').textContent = ''; for (let i = 0; i < (W.rounds || 0); i++) $('rounds').append(el('b', i < v ? 'in' : '')); });
  }
  function touch(view) {                      /* the buttons where Input says they are, and the pad under the thumb */
    const show2 = Input.touched || (window.matchMedia && matchMedia('(pointer: coarse)').matches); document.body.dataset.touch = show2 ? 1 : 0; const s = getComputedStyle(document.documentElement), px = (n) => parseFloat(s.getPropertyValue(n)) || 0;
    for (const b of Input.place(window.innerWidth, window.innerHeight, { right: px('--safe-right'), bottom: px('--safe-bottom') })) { const e = $('b-' + b.a); e.style.width = e.style.height = b.r * 2 + 'px'; e.style.left = b.x - b.r + 'px'; e.style.top = b.y - b.r + 'px'; }
  }
  function fingers() { const p = Input.pad, e = $('pad'); if (!!p !== !!last.pad) { last.pad = !!p; e.dataset.on = p ? 1 : 0; } if (p) { e.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; e.firstElementChild.style.transform = 'translate(' + p.dx + 'px,' + p.dy + 'px)'; } for (const a of ['jump', 'strike']) { const d = Input.held(a) ? 1 : 0; if (last['b' + a] !== d) { last['b' + a] = d; $('b-' + a).dataset.on = d; } } if (Input.touched && document.body.dataset.touch !== '1') touch(); }
  function tell(s) { const t = $('tell'); t.textContent = s; t.dataset.on = s ? 1 : 0; }
  return { make: make, keys: keys, show: show, tick: tick, touch: touch, fingers: fingers, tell: tell, clock: clock, state: () => now };
})();
