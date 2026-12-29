// How he moves. The numbers are those of a 3D survival game Robin has played for months and calls smooth and snappy (Skargard, 2026-12-28); change them there where your
// game asks for it, and one at a time. Metres and seconds.
export const HERO = {
  run: 4.4, sprint: 6.8, walk: 1.6, back: 3.0, guard: 2.2, aim: 2.2, sneak: 1.6, swim: 2.9, wade: 0.45,
  quick: 34,                 // how fast he has his full speed (a second): nearly at once, both ways
  turnFree: 15, turnFace: 22, turnBlow: 34,      // how fast he turns: going where he wants, facing what he looks at, into a blow
  jump: 7.0, fall: 17.6,     // up at 7 m a second, down at 17.6 m a second and second: 1.39 m high, 0.8 s long
  hop: 0.45,                 // a jump from a stand is steered this much, one from a run keeps the way it began
  late: 0.10, early: 0.15,   // a jump still counts so long after the edge, and so long before the ground
  dash: 11.5, dashLong: 0.34, dashSafe: 0.26, dashCost: 14,      // the dodge: nothing hurts him in its first part
  wide: 0.32, tall: 1.8,
  hp: 100, breath: 100, breathBack: 26, breathWait: 0.7, sprintCost: 11, jumpCost: 4,
  mend: 3, mendAfter: 6, mendTo: 0.6, fireMend: 12, fireNear: 4.5,      // he mends by himself up to a part, and wholly by a fire (rest is a gift, nothing here is a punishment)
  // a guard raised this short a time before the blow throws it back and opens his foe
  parry: 0.24, parryOpen: 1.9, openHurts: 1.5, shieldTakes: 0.8, bareTakes: 0.5, guardWide: 1.25,
  cross: 7,      // one who raids and is struck by him goes for him so many seconds, then back to what he came for
  // so long time stands still when a blow lands (craft/fighting.md): the weight of it, never a shaken picture
  stop: { cut: 0.055, last: 0.095, great: 0.12, fell: 0.065, parry: 0.11, shield: 0.06, own: 0.045, ouch: 0.07, ouchHard: 0.115, shot: 0.045 },
  falter: 0.45, falterNear: 3.6,      // after a parry the others near him hesitate
  next: 0.84,                // the next blow of a chain may begin when so much of this one is done
  kept: 0.32,                // a press of a button in the middle of something else is remembered so long
  reachOut: 2.4, reachWide: 1.35,      // a blow finds the nearest foe this much beyond its reach, and this far to the side (radians)
};
