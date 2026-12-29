// The few signs there are, drawn with one line each: they take the colour of what they stand in.
const s = (d, more = '') =>
  `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${more}</svg>`;
export const ICONS = {
  strike: s('<path d="M38 7 20 29M38 7l-2 9-13 15M38 7l-9 3-13 15"/><path d="m12 23 13 12M17 31 8 41"/>'),
  guard: s('<path d="M24 6c6 4 11 5 16 5 0 16-4 26-16 32C12 37 8 27 8 11c5 0 10-1 16-5Z"/><path d="M24 15v18M16 22h16"/>'),
  dodge: s('<path d="M9 30c3-13 16-19 29-13"/><path d="m31 9 8 8-9 7"/><path d="M8 40h9M22 40h5"/>'),
  jump: s('<path d="M24 33V9"/><path d="m13 19 11-11 11 11"/><path d="M12 41h24"/>'),
  sneak: s('<path d="M5 25c10-13 28-13 38 0-10 12-28 12-38 0Z"/><path d="M10 40 38 9"/>'),
  bow: s('<path d="M13 6c22 6 26 14 26 18s-4 12-26 18"/><path d="M13 6v36"/><path d="M4 24h31M29 18l7 6-7 6"/>'),
  aim: s('<circle cx="24" cy="24" r="13"/><path d="M24 5v10M24 33v10M5 24h10M33 24h10"/>'),
  menu: s('<path d="M10 14h28M10 24h28M10 34h28"/>'),
  way: s('<path fill="currentColor" d="M24 7 36 37 24 30 12 37Z"/>'),
};
