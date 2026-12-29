// The bodies a foe can have, and how each fights. data/game.json lays its own numbers over a row (hp, blow, run, size, tint, name).
//   figure   what is drawn: a beast's file, or a man with these clothes and this in his hand (src/view/cast.js)
//   see      metres he sees you from (half when you sneak)      ring   where he waits while others strike       wait  seconds between his blows
//   bites    his blows: from: he begins this near (metres from edge to edge); wind: how long he shows it; dur, hit: the blow and when in it it strikes;
//            reach; go: how fast he comes forward in it; k: times his blow; push; rest: how long he stands open after; far: only from beyond this
//   stout    a light blow does not break off his own
//            (nor does a second one before he has struck in his turn, 2.4 s at most: nobody is held helpless by quick little cuts)
//   guards   the part of the time his shield is up: up, it stops everything from the front. Go round him, wait, or strike it aside (the last cut of a chain, a great blow, a parry)

const CUT = { name: 'cut', track: 'cut1', from: 1.6, wind: 0.62, dur: 0.44, hit: 0.32, reach: 1.45, go: 2.6, k: 1, push: 2.4, rest: 0.75 };
export const FOES = {
  wolf: { figure: 'wolf', hp: 40, blow: 14, run: 6.4, walk: 1.2, see: 17, wide: 0.42, tall: 0.85, long: 0.55, ring: 4.4, wait: [0.8, 2.0], sound: 'wolf',
    bites: [{ name: 'leap', from: 4.2, far: 1.9, wind: 0.55, dur: 0.50, hit: 0.44, reach: 1.15, go: 8.2, k: 1, push: 3.2, rest: 0.85 },
      { name: 'snap', from: 1.7, wind: 0.42, dur: 0.40, hit: 0.42, reach: 1.15, go: 1.6, k: 0.7, push: 1.6, rest: 0.6 }] },
  boar: { figure: 'boar', hp: 58, blow: 14, run: 5.6, walk: 0.8, see: 11, wide: 0.52, tall: 0.95, long: 0.5, ring: 5.2, wait: [1.2, 2.4], stout: 1, sound: 'boar',
    bites: [{ name: 'rush', from: 7.5, far: 2.6, wind: 0.72, dur: 0.90, hit: 0.10, hitTo: 0.92, reach: 0.75, go: 8.6, k: 1.2, push: 5.5, rest: 1.15 },
      { name: 'tusk', from: 1.7, wind: 0.48, dur: 0.44, hit: 0.42, reach: 1.1, go: 2.0, k: 0.8, push: 3, rest: 0.8 }] },
  man: { figure: { body: 'tunic', head: 'head_man', arm: 'sword', shield: 1 }, hp: 60, blow: 13, run: 3.9, walk: 1.2, see: 20, wide: 0.34, tall: 1.8,
    ring: 3.6, wait: [0.7, 1.8], guards: 0.35, sound: 'man',
    bites: [CUT, { ...CUT, name: 'back', track: 'cut2', wind: 0.5, k: 0.9 },
      { name: 'great', track: 'heavy', from: 1.9, wind: 1.0, dur: 0.54, hit: 0.24, reach: 1.6, go: 4, k: 1.7, push: 5.5, rest: 1.2, seldom: 0.3 }] },
  raider: {
    figure: { body: 'leather', head: 'head_man', arm: 'axe', shield: 0 }, hp: 55, blow: 15, run: 4.2, walk: 1.2, see: 20, wide: 0.34, tall: 1.8, ring: 3.6,
    wait: [0.6, 1.6], sound: 'man', bites: [{ ...CUT, track: 'club', name: 'chop' }, { ...CUT, name: 'back', track: 'cut2', wind: 0.55 }]
  },
  spearman: {
    figure: { body: 'tunic', head: 'head_helm', arm: 'spear', shield: 0 }, hp: 55, blow: 13, run: 3.8, walk: 1.2, see: 20, wide: 0.34, tall: 1.8, ring: 4.2,
    wait: [0.8, 1.8], sound: 'man',
    bites: [{ name: 'stab', track: 'stab1', from: 2.4, wind: 0.6, dur: 0.46, hit: 0.36, reach: 2.2, go: 2.4, k: 1, push: 2.2, rest: 0.8 }]
  },
  guard: {
    figure: { body: 'mail', head: 'head_helm', arm: 'sword', shield: 1 }, hp: 95, blow: 16, run: 3.6, walk: 1.1, see: 20, wide: 0.36, tall: 1.8, ring: 3.6,
    wait: [0.7, 1.7], guards: 0.55, stout: 1, sound: 'man', bites: [CUT, { ...CUT, name: 'back', track: 'cut2', wind: 0.5 }]
  },
  brute: { figure: { body: 'rags', head: 'head_man', arm: 'club', shield: 0, size: 1.32 }, hp: 170, blow: 24, run: 3.4, walk: 1.0, see: 18, wide: 0.5,
    tall: 2.35, ring: 4.6, wait: [1.0, 2.2], stout: 1, sound: 'brute',
    bites: [{ name: 'slam', track: 'cut3', from: 2.2, wind: 0.95, dur: 0.62, hit: 0.34, reach: 1.9, go: 3.4, k: 1.2, push: 7, rest: 1.3 },
      { name: 'sweep', track: 'heavy', from: 1.9, wind: 0.7, dur: 0.56, hit: 0.24, reach: 1.8, go: 2, k: 0.8, push: 5, rest: 0.9 }] },
  archer: { figure: { body: 'leather', head: 'head_woman', arm: 'bow', shield: 0 }, hp: 38, blow: 12, run: 3.7, walk: 1.2, see: 28, wide: 0.34, tall: 1.8,
    ring: 11, wait: [1.2, 2.4], keeps: 9, sound: 'man',
    bites: [{ name: 'shoot', track: 'bow', from: 22, wind: 0.95, dur: 0.35, hit: 0.15, shoots: { v: 27, g: 5, r: 0.15, look: 'arrow' }, go: 0, k: 1, push: 1.5, rest: 0.7 }] },
  blob: { figure: 'blob', hp: 30, blow: 8, run: 2.6, walk: 0.8, see: 12, wide: 0.5, tall: 0.8, ring: 3.2, wait: [0.8, 1.8], sound: 'blob',
    bites: [{ name: 'hop', from: 3, wind: 0.6, dur: 0.55, hit: 0.75, reach: 0.75, go: 5, k: 1, push: 3, rest: 0.9 }] },
};
/** Other words for the same bodies; what is in neither list stands as a man (and is said once in the log). */
export const LIKE = {
  person: 'man', bandit: 'raider', viking: 'raider', soldier: 'guard', knight: 'guard', swordsman: 'man', axeman: 'raider', troll: 'brute', ogre: 'brute',
  giant: 'brute', golem: 'brute', bear: 'boar', bull: 'boar', pig: 'boar', dog: 'wolf', fox: 'wolf', hound: 'wolf', slime: 'blob', jelly: 'blob',
  ghost: 'blob', skeleton: 'spearman', orc: 'brute', goblin: 'raider', zombie: 'brute', bowman: 'archer', hunter: 'archer', mage: 'archer'
};
