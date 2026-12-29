// The menus: the pause menu behind the ☰ button, and the settings. Big buttons, a few things a screen, made for a
// thumb. The words are placeholders.
import { QUALITY } from '../view/quality.js';
import { CARS } from '../data/cars.js';
import { STATIONS } from '../audio/stations.js';

/** The hour held still from the settings, or 'clock': the day goes round. */
export const SKY_HOURS = [['clock', 'Clock'], ['13', 'Day'], ['20.5', 'Sunset'], ['23.5', 'Night']];

function sheet(id) {
  const el = document.createElement('div');
  el.id = id;
  el.className = 'sheet';
  el.dataset.ui = '';
  el.hidden = true;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.body.appendChild(el);
  return el;
}

/** The pause menu: back to the road, onto the road when stuck, the map, the test ground, the settings, the start screen. */
export function createPauseMenu(handlers) {
  const el = sheet('pauseMenu');
  const items = [
    ['resume', '▶️', 'Drive on'],
    ['rescue', '🛟', 'Back to the road'],
    ['map', '🗺️', 'Map'],
    ['range', '🧪', 'Test ground'],
    ['settings', '⚙️', 'Settings'],
    ['start', '🏠', 'Start screen'],
  ];
  el.innerHTML = `<div class="sh"><b>Paused</b></div><div class="grid">${items.map(([k, i, n]) => `<button type="button" data-k="${k}"><span>${i}</span>${n}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    el.hidden = true;
    const fn = handlers[b.dataset.k];
    if (fn) fn();
  }));
  return {
    show() {
      el.hidden = false;
    },
    hide() {
      el.hidden = true;
    },
    get open() {
      return !el.hidden;
    },
  };
}

/**
 * The settings: the car (the stand-ins, all free to try), the sound's volumes, the quality, the controls, the
 * navigation, starting over, the log. `get()` gives the settings, `set(patch)` saves a change; `car()` the car
 * driven and `onCar(id)` another one; `sky()` the hour held (one of `SKY_HOURS`) and `onSky(h)` another; `station()`
 * the station playing and `onStation(id)` another ('off' for none); `onReset` a new game.
 */
export function createSettings({ get, set, car, onCar, sky, onSky, station, onStation, onReset, onLog, onClose, onTilt }) {
  const el = sheet('settings');
  let resetArmed = 0;

  function render() {
    const s = get();
    const seg = (key, options, value) => `<div class="seg">${options.map(([v, n]) => `<button type="button" data-set="${key}" data-v="${v}" class="${String(value) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const slider = (key, label, value, min = 0, max = 1, stepV = 0.05) => `<label class="slider"><span>${label}</span><input type="range" data-slide="${key}" min="${min}" max="${max}" step="${stepV}" value="${value}"></label>`;
    el.innerHTML = `
      <div class="sh"><b>Settings</b><button type="button" class="x">Done</button></div>
      <h4>Car</h4>
      ${seg('car', CARS.map((c) => [c.id, c.name]), car())}
      <p class="note">Three stand-ins: a small car, a sports car and a pickup that is at home off the road.</p>
      <h4>Sound</h4>
      ${slider('volume.master', 'Everything', s.volume.master)}
      ${slider('volume.sfx', 'The car and the town', s.volume.sfx)}
      ${STATIONS.length ? `${slider('volume.music', 'Music', s.volume.music)}
      ${seg('station', [['off', 'Off'], ...STATIONS.map((t) => [t.id, t.name])], station())}` : ''}
      <h4>Time of day</h4>
      ${seg('sky', SKY_HOURS, sky())}
      <h4>Picture</h4>
      ${seg('quality', [['auto', 'Auto'], ...Object.keys(QUALITY).map((k) => [k, QUALITY[k].name])], s.quality)}
      <h4>Controls</h4>
      ${seg('controls', [['stick', 'Stick'], ['pedals', 'Pedals']], s.controls)}
      <p class="note">Stick: one thumb on the pad at the bottom. Higher up is faster, the bottom row backs up, sideways steers. Pedals: tap GAS and BRAKE, steer with the rest of the screen. On a computer: W A S D, Shift and Q for the gears, Space to drift.</p>
      <p class="note">Where the stick sits:</p>
      ${seg('stickSide', [['left', 'Left'], ['middle', 'Middle'], ['right', 'Right']], s.stickSide)}
      <h4>Navigation</h4>
      ${seg('navMode', [['full', 'Full'], ['simple', 'Simple'], ['off', 'Off']], s.navMode)}
      <p class="note">Full: a blue line on the road and a turn sign. Simple: only the sign before a turn. Off: neither.</p>
      <h4>Steering</h4>
      ${seg('steering', [['touch', 'By finger'], ['tilt', 'Tilt the phone']], s.steering)}
      ${slider('sensitivity', 'How quick', s.sensitivity, 0.5, 1.5, 0.05)}
      <h4>Other</h4>
      <div class="row2"><button type="button" class="log">Log and frames</button><button type="button" class="reset">Start over</button></div>`;
    el.querySelector('.x').addEventListener('click', () => {
      el.hidden = true;
      if (onClose) onClose();
    });
    el.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => {
      const key = b.dataset.set;
      const v = b.dataset.v;
      if (key === 'car') onCar(v);
      else if (key === 'sky') onSky(v);
      else if (key === 'station') onStation(v);
      else {
        if (key === 'steering' && v === 'tilt' && onTilt) onTilt();
        set({ [key]: v });
      }
      render();
    }));
    el.querySelectorAll('[data-slide]').forEach((inp) => inp.addEventListener('input', () => {
      const key = inp.dataset.slide;
      const v = Number(inp.value);
      if (key.startsWith('volume.')) set({ volume: { ...get().volume, [key.slice(7)]: v } });
      else set({ [key]: v });
    }));
    el.querySelector('.log').addEventListener('click', () => onLog && onLog());
    el.querySelector('.reset').addEventListener('click', (e) => {
      if (Date.now() - resetArmed < 3000) {
        onReset();
        e.target.textContent = 'A new game';
        resetArmed = 0;
      } else {
        resetArmed = Date.now();
        e.target.textContent = 'Sure? Tap again';
      }
    });
  }

  return {
    show() {
      render();
      el.hidden = false;
    },
    hide() {
      el.hidden = true;
    },
    get open() {
      return !el.hidden;
    },
  };
}
