// "How to play": the game on one screen, for a new player. Shown once at the first start and from the start
// screen's button. Short, an icon a point. Driving is told for the controls chosen. The words are placeholders.

const STICK = [
  ['🕹️', 'Drive', 'Hold your thumb on the pad at the bottom. Higher up is faster: 15, 30, 50, 70, 90. STOP stands still, BACK backs up. Let go and the car stops.'],
  ['👆', 'Steer', 'Move your thumb left or right on the pad. The middle is straight ahead, further out turns more. The pad can sit left, in the middle or right (Settings).'],
  ['💨', 'Drift', 'Tap twice quickly with your thumb: the handbrake! The tail slides out in the bend.'],
];
const PEDALS = [
  ['🚗', 'Drive', 'Tap GAS to go a step faster and BRAKE to slow a step. Hold BRAKE to stop. The car keeps its speed by itself.'],
  ['👆', 'Steer', 'Hold a finger on the left or the right side of the screen. Further from the middle turns more. You can also tilt the phone (Settings).'],
  ['💨', 'Drift', 'Tap BRAKE twice quickly: the handbrake! The tail slides out in the bend.'],
];
const KEYS = ['⌨️', 'On a computer', 'W is the gas, S the brake (and it backs up), A and D steer. Shift shifts up: every gear goes faster. Q shifts down. Hold Space to drift.'];

const POINTS = [
  ['📦', 'Deliveries', 'Follow the blue line and stop in the ring. You are paid by the distance, and the next delivery is ready.'],
  ['🗺️', 'Map', 'Tap the round map to see the whole town. Tap a place and "Drive there".'],
  ['🛟', 'Stuck?', 'Tap "Back to the road" (it comes after a crash, and is always under ☰): the car is put on the street.'],
];

/** `controls()` gives the controls chosen ('stick' or 'pedals'), read each time the screen opens. */
export function createHowTo({ onClose, controls = () => 'stick' } = {}) {
  const el = document.createElement('div');
  el.id = 'howto';
  el.className = 'sheet';
  el.dataset.ui = '';
  el.hidden = true;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.body.appendChild(el);
  const close = () => {
    el.hidden = true;
    if (onClose) onClose();
  };
  function render() {
    const points = [...(controls() === 'pedals' ? PEDALS : STICK), KEYS, ...POINTS];
    el.innerHTML = `
    <div class="sh"><b>How to play</b><button type="button" class="x">Drive!</button></div>
    ${points.map(([icon, title, text]) => `<div class="hp"><span>${icon}</span><div><b>${title}</b><p>${text}</p></div></div>`).join('')}
    <button type="button" class="go">Off we go!</button>`;
    el.querySelector('.x').addEventListener('click', close);
    el.querySelector('.go').addEventListener('click', close);
  }
  render();
  return {
    show() {
      render();
      el.hidden = false;
      el.scrollTop = 0;
    },
    get open() {
      return !el.hidden;
    },
  };
}
