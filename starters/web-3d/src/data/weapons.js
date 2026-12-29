// The weapons side by side: npm run bot -- --weapons prints what each does to each foe. A new one is a new row; its shape is made in src/view/arms.js under the same name.
//   d        what one blow does          reach   metres from him to the edge of the foe       arc   how wide, radians to each side
//   k        how hard it knocks          cost    breath                                       step  the longest step he takes into it
//   blows    [track in src/view/strokes.js, seconds, when it strikes (0 to 1), times d, push]; one after another while the button is pressed in time
//   great    the same, for the button held
//   two      both hands: no shield beside it        shoots  what flies: { d, v, g: how it falls, draw: seconds to full, r }

export const WEAPONS = {
  sword: {
    say: 'Sword', d: 11, reach: 1.5, arc: 1.05, k: 1, cost: 5, step: 1.35,
    blows: [['cut1', 0.42, 0.32, 1, 2.4], ['cut2', 0.42, 0.33, 1, 2.4], ['cut3', 0.56, 0.34, 1.5, 4.5]], great: ['heavy', 0.52, 0.22, 2.4, 6.5, 12],
    sound: 'blade'
  },
  axe: {
    say: 'Axe', d: 13, reach: 1.4, arc: 0.95, k: 1.2, cost: 6, step: 1.35,
    blows: [['club', 0.50, 0.34, 1, 3], ['cut2', 0.50, 0.33, 1, 3], ['cut3', 0.60, 0.34, 1.6, 5]], great: ['heavy', 0.56, 0.22, 2.5, 7, 13], sound: 'blade'
  },
  spear: {
    say: 'Spear', d: 10, reach: 2.25, arc: 0.5, k: 0.8, cost: 5, step: 1.05, two: 1,
    blows: [['stab1', 0.44, 0.36, 1, 2], ['stab2', 0.44, 0.36, 1, 2], ['stab3', 0.56, 0.40, 1.5, 4]], great: ['lunge', 0.56, 0.30, 2.4, 6.5, 12],
    sound: 'thrust'
  },
  club: {
    say: 'Club', d: 9, reach: 1.35, arc: 1, k: 1.5, cost: 6, step: 1.3,
    blows: [['club', 0.50, 0.34, 1, 3.6], ['cut2', 0.50, 0.33, 1, 3.6], ['cut3', 0.60, 0.34, 1.6, 6]], great: ['heavy', 0.58, 0.22, 2.4, 8.5, 13],
    sound: 'blunt'
  },
  fists: {
    say: 'Fists', d: 6, reach: 1.1, arc: 0.9, k: 0.7, cost: 3, step: 1.2, two: 1,
    blows: [['jab', 0.30, 0.36, 1, 1.6], ['cross', 0.34, 0.36, 1.1, 2], ['hook', 0.46, 0.38, 1.6, 4]], great: ['slam', 0.56, 0.36, 2.6, 6, 10], sound: 'blunt'
  },
  staff: {
    say: 'Staff', d: 8, reach: 1.7, arc: 1, k: 1, cost: 5, step: 0.6, two: 1, blows: [['cast', 0.46, 0.40, 1, 2]], great: ['slam', 0.70, 0.36, 2.2, 8, 16],
    shoots: { d: 13, v: 19, g: 0, r: 0.35, look: 'bolt', far: 34 }, ring: 3.4, sound: 'magic'
  },
  bow: { say: 'Bow', d: 5, reach: 1.1, arc: 0.9, k: 0.6, cost: 0, step: 0, two: 1, shoots: { d: 27, v: 66, g: 4, r: 0.14, draw: 0.8, look: 'arrow', far: 90 }, sound: 'bow' },
};
export const SAME = {
  mace: 'club', hammer: 'club', cudgel: 'club', wand: 'staff', magic: 'staff', none: 'fists', hands: 'fists', crossbow: 'bow', gun: 'bow', knife: 'sword',
  dagger: 'sword', greatsword: 'sword', lance: 'spear'
};
