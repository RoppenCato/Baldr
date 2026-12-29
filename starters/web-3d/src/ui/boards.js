// The boards that lie over the game: the first page, the menu, the end. One at a time; each is built when it opens, so that it always tells the truth. Choices are shown at once, as
// chips (Robin). A board taller than the glass scrolls and begins at its top (margin: auto on what lies in it, never a centred box).
import { time } from './hud.js';
import { told } from './hands.js';

const el = (tag, more = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(more)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, '');
  else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return e;
};
export class Boards {
  constructor(root, spec, { set, set: { get, put }, on }) { this.root = root; this.spec = spec; this.get = get; this.put = put; this.on = on; this.open = null; void set; }
  show(name, ...more) {
    this.open = name; this.root.replaceChildren(this[name](...more)); this.root.dataset.open = this.root.parentElement.dataset.board = name;
    this.root.querySelector('[data-first]')?.focus({ preventScroll: true }); this.root.scrollTop = 0;
  }
  shut() { if (!this.open) return; this.open = null; this.root.replaceChildren(); this.root.dataset.open = ''; delete this.root.parentElement.dataset.board; }
  /** A pad's A, or Enter: the first button. */
  yes() { this.root.querySelector('[data-first]')?.click(); }
  press(text, f, first) { return el('button', { class: first ? 'main' : 'plain', 'data-first': first ? true : null, onclick: () => { this.on.tap(); f(); } }, text); }
  chips(name, list, what) {
    const now = this.get(name), box = el('div', { class: 'chips', role: 'group', 'aria-label': what });
    for (const [v, say] of list)
      box.append(el('button', {
        class: 'chip', 'aria-pressed': String(v === now), onclick: (e) => {
          this.put(name, v); this.on.tap(); box.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget)));
        }
      }, say));
    return el('section', {}, el('h3', {}, what), box);
  }
  slide(name, what, lo, hi, step) {
    const i = el('input',
      { type: 'range', min: lo, max: hi, step, value: this.get(name), 'aria-label': what, oninput: (e) => this.put(name, Number(e.target.value)) });
    return el('section', { class: 'slide' }, el('h3', {}, what), i);
  }
  keys(few) {
    const kind = this.on.kind(), rows = told(this.spec.can, this.spec.hero.weapon === 'bow');
    if (kind === 'touch')
      return el('p', { class: 'soft' }, 'Left thumb: go; farther out, a sprint. Right thumb: look, and the round buttons. Hold the blow for a great one.');
    return el('dl', { class: 'keys' }, ...rows.filter((r) => !few || !/^(Go|Look|Menu|Behind|Tell)/.test(r[0])).filter((r) =>
      (kind === 'pad' ? r[2] : r[1])).flatMap((r) => [el('dt', {}, kind === 'pad' ? r[2] : r[1]), el('dd', {}, r[0])]));
  }

  /** The first page. `kept`: there is a game to go on with. */
  first(kept) {
    return el('div', { class: 'board first' }, el('h1', {}, this.spec.name), this.spec.line ? el('p', { class: 'line' }, this.spec.line) : null,
      el('div', { class: 'row' }, this.press(kept ? 'Go on' : 'Play', () => this.on.play(kept), true),
        kept ? this.press('From the start', () => this.on.play(false)) : null), this.keys(true));
  }
  /** While the game comes down. */
  wait(text) { return el('div', { class: 'board first' }, el('h1', {}, this.spec.name), el('p', { class: 'line' }, text), el('div', { class: 'load' }, el('i', {}))); }
  load(k) { const i = this.root.querySelector('.load i'); if (i) i.style.transform = `scaleX(${k})`; }
  menu(note) {
    const S = this.spec, top = [this.press('Go on', () => this.on.go(), true), this.press('From the start', () => this.on.play(false)),
      this.on.reports ? this.press('Reports', () => this.on.reports()) : null,
      document.fullscreenEnabled ? this.press(document.fullscreenElement ? 'Small screen' : 'Full screen', () => this.on.full()) : null];
    return el('div', { class: 'board' }, el('h2', {}, S.name), note ? el('p', { class: 'line' }, note) : null, el('div', { class: 'row' }, ...top), el('div', { class: 'two' },
      el('div', {}, this.chips('level', [['auto', 'Auto'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']], 'The picture'),
        S.view === 'above' ? null : this.chips('view', [['behind', 'Behind him'], ['eyes', 'His eyes']], 'The view'), this.slide('sound', 'Sound', 0, 1, 0.05),
        this.slide('music', 'Music', 0, 1, 0.05), S.view === 'above' ? null : this.slide('turn', 'How fast the view turns', 0.3, 2.5, 0.05)),
        el('div', {}, el('h3', {}, 'The hands'), this.keys())));
  }
  end(G) {
    const won = G.goal.state === 'won', S = this.spec, n = G.felled, gone = n ? `${n} felled in ${time(G.goal.time)}` : time(G.goal.time);
    return el('div', { class: `board end ${G.goal.state}` }, el('h1', {}, won ? S.goal.won : S.goal.lost), el('p', { class: 'line' }, gone),
      el('div', { class: 'row' }, this.press('Again', () => this.on.play(false), true), this.press('Stay here', () => this.on.go())));
  }
  fault(text) {
    return el('div', { class: 'board' }, el('h2', {}, 'The game could not begin'), el('p', { class: 'line' }, text),
      el('div', { class: 'row' }, this.press('Try again', () => location.reload(), true)));
  }
}
