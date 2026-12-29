// The test ground's panel: which layout stands on the ground, which vehicle he drives there, and the way out. Opened
// by the ground's own round button. The vehicles are in groups (Robin, 2026-12-22: "cathegoriesed and easy to browse
// through"), one group on screen at a time, picked from a row of tabs; it opens on the group of the vehicle he is in.
// With three stand-ins the groups look too many; they are here because a game soon has thirty vehicles.
import { RANGE_LAYOUTS } from '../sim/range.js';
import { CAR_CLASSES } from '../data/cars.js';

/** The groups of the picker: [id, name, the classes in it]. Every class of data/cars.js is in one (a test asks). */
export const RANGE_GROUPS = [
  ['mine', '⭐ Mine', null],
  ['daily', '🚗 Everyday', ['small']],
  ['sport', '🏎️ Sport', ['sports']],
  ['big', '🚙 Big', ['pickup']],
];

/** The group a vehicle is shown in, and the vehicles of a group ("Mine" holds what he owns, beside its own group). */
export function rangeGroupOf(v) {
  const g = RANGE_GROUPS.find(([, , cls]) => cls && cls.includes(v.cls));
  return g ? g[0] : RANGE_GROUPS[RANGE_GROUPS.length - 1][0];
}
export function rangeGroup(vehicles, group) {
  return vehicles.filter((v) => (group === 'mine' ? v.owned : rangeGroupOf(v) === group));
}

export function createRangeUi({ onLayout, onVehicle, onRestart, onLeave, onClose } = {}) {
  const el = document.createElement('div');
  el.id = 'rangePanel';
  el.className = 'sheet';
  el.dataset.ui = '';
  el.hidden = true;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.body.appendChild(el);
  let group = null;

  return {
    /** `vehicles`: [{ id, name, cls, owned }]; `layout` and `vehicle` what is on now. */
    show({ vehicles, layout, vehicle }) {
      const now = vehicles.find((v) => v.id === vehicle);
      if (!group || !rangeGroup(vehicles, group).length) group = now ? rangeGroupOf(now) : 'mine';
      const row = (v) => `<button type="button" class="rv ${v.id === vehicle ? 'on' : ''}" data-v="${v.id}"><b>${v.name}</b><small>${CAR_CLASSES[v.cls].name}${v.owned ? ' · yours' : ''}</small></button>`;
      const tabs = RANGE_GROUPS.map(([id, name]) => [id, name, rangeGroup(vehicles, id).length]).filter((t) => t[2] > 0);
      el.innerHTML = `
        <div class="sh"><b>Test ground</b><button type="button" class="x">Close</button></div>
        <p class="rsum">Nothing counts here: drive any of them as you like.</p>
        <h4>Ground</h4>
        <div class="seg">${Object.entries(RANGE_LAYOUTS).map(([k, n]) => `<button type="button" data-l="${k}" class="${k === layout ? 'on' : ''}">${n}</button>`).join('')}</div>
        <h4>Vehicle${now ? `: <span class="rnow">${now.name}</span>` : ''}</h4>
        <div class="rtabs">${tabs.map(([id, name, n]) => `<button type="button" data-g="${id}" class="${id === group ? 'on' : ''}">${name} <i>${n}</i></button>`).join('')}</div>
        <div class="rgrid"></div>
        <div class="rbtns"><button type="button" class="restart">↩︎ Back to the start</button><button type="button" class="leave">Leave the test ground</button></div>`;
      const grid = el.querySelector('.rgrid');
      const fill = () => {
        grid.innerHTML = rangeGroup(vehicles, group).map(row).join('');
        grid.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
          el.hidden = true;
          if (onVehicle) onVehicle(b.dataset.v);
        }));
        el.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('on', b.dataset.g === group));
      };
      fill();
      el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
        group = b.dataset.g;
        fill();
      }));
      const on = el.querySelector('.rtabs .on');
      if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      const close = () => {
        el.hidden = true;
        if (onClose) onClose();
      };
      el.querySelector('.x').addEventListener('click', close);
      el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => {
        el.hidden = true;
        if (onLayout) onLayout(b.dataset.l);
      }));
      el.querySelector('.restart').addEventListener('click', () => {
        el.hidden = true;
        if (onRestart) onRestart();
      });
      el.querySelector('.leave').addEventListener('click', () => {
        el.hidden = true;
        if (onLeave) onLeave();
      });
      el.hidden = false;
      el.scrollTop = 0;
    },
    hide() {
      el.hidden = true;
    },
    get open() {
      return !el.hidden;
    },
  };
}
