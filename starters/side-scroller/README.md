# The side-scroller starter: a hero, ledges, foes and a way out, seen from the side

Copied into a new game when it is seen from the side and one runs and jumps. Canvas 2D, plain scripts, nothing to install; a double click
runs it, on a computer and on a phone held on its side. It begins with the handling Robin liked in FapleGlory (2026-11-04). The idea, the
look and the level are one file, `data/game.json`. Everything seen is drawn by code; the sounds are Baldr's own (`assets/CREDITS.md`).

## Run, test, look

```
Play.bat             a double click: lays the idea ready, opens the page off the disk   (npm start does the same)
npm run serve        a server on port 5211; add  -- --phone  for a phone on the same wifi (that way was not tried)
npm test             the scripts parse, no name twice, then tests/*.js; a line with !! is a fault, the last line says how many
npm run level        the levels as text and what is wrong with them in words;  -- --seed 7 --length 150  draws a new one
npm run look         pictures at 1920x1080, 3440x1440 and 915x412 by a hidden, muted browser (Edge or Chrome) into pictures/
```

`tools/look.mjs --do "start; at 0.4; hold right 0.5; shot a; strip jump 8 0.08; live 3; bot 20"`: the steps stand at its top, as does
`--idea other.json`. In a page of your own: `?mute=1` no sound, `?drive=1` waits for `Loop.step(60)`, `?bot=1` it plays itself.

**After a change to `data/game.json` run `node tools/lay.mjs`** (Play.bat and npm test do it): off the disk a page cannot read json, so a copy lies in `data/game.js`.

Keys: arrows run and climb, D jumps, A strikes (the keys Robin gave for FapleGlory), or W A S D, space and J by a choice in the menu (Esc).
Fingers: the left thumb is a pad wherever it lands, two buttons at the right, held as long as the finger lies there.

## The idea: `data/game.json`

The form is `C:/dev/Baldr/concepts/examples/README.md`; two whole ideas for this starter lie there: `side-bell-above-the-snow.json` and
`side-nine-lamps.json`. All fields may be left out; what is wrong or not known is said in words in the log, and the game goes on.

| Field | What it does here |
| --- | --- |
| `name`, `line` | the title, and the sentence under it |
| `world` | `kind` meadow, desert, snow, dark_forest; `hour` 0 to 24 the light; `seed`; `weather` clear, snow, rain, dust, leaves, fireflies, pollen |
| `look` | colours over the place's own: `light`, `sky`, `mist`, `ground`, `leaf`, `soil`, `stone` |
| `hero` | `weapon` sword, axe, spear, fists, whip, staff, bow, gun; `hp`, `run`; `wear` hood, hat, cap, hair, helm; `tint`, `hair`, `skin` |
| `can` | strike, shoot, jump, climb |
| `foes` | rows with `name`, `body` blob, beetle, boar, wolf, flyer, man (also mushroom, moth, bat, crow ...), `hp`, `blow`, `run`, `size`, `tint`, `weapon`, `wear`, `count`, `at` |
| `take` | `name`, `body` lamp, coin, fruit, gem, flower; `tint` |
| `goal` | `kind` reach, gather, fell, last; `what`, `count`, `seconds`; `say`, `won`, `lost` |
| `sound` | `music` journey, village, danger, none; `place` birds, wind, forest, none |
| `level` or `levels` | `map` drawn by hand, or `seed` and `length`; several one after the other in `levels` |

A map is rows of text, a mark a square of 16 units (he is 22 high, jumps two squares up and three across):

```
#  ground      =  a ledge: up through it, down onto it     / \  a slope     H  a ladder     ^  spikes
@  the start   !  the way out    *  a thing to take   +  a heart   1 to 9  a foe, by its row in foes   space  air
```

## The numbers: what Robin has felt (FapleGlory, 2026-11-04) and what nobody has

All stand in `src/rules.js`. What is not in this table is mine and not felt: the foes other than the blob, every weapon but the staff and
the sword's reach, ladders, slopes, spikes, the pause at a blow (0.05 s), the phone's nearer view, the light, the song under it all.

| Number | Robin |
| --- | --- |
| run 90 units a second, full speed in 0.06 s (accel 1400) | "works well" |
| jump 230, gravity 720: 36.7 high | "better" (215 was too low) |
| the camera right behind him, lag 0.08, no lead | "better"; with a lead "disorienting" |
| a bolt: 240 a second, 150 far, 7 to 12, every 0.4 s (the staff) | "works well" |
| a bump: 5, thrown back 70 and 90 up, one second of grace | "works well" (on a ladder he keeps his hold: mine) |
| a foe of 24 health at 22 a second (the blob; here it hops, which is new) | "works well" |
| strips behind him at 0.04, 0.15, 0.35, 0.7, 1 and 1.3 of his way | "looks great" (other pictures there) |
| a jump 0.12 s early or 0.1 s late still counts, feet 4 over the edge | Robin asked for it, has not tried it |

No screen shake, ever: a blow is a short pause, a flash, a push and a sound.

## The files

| File in `src/` | What | To leave it out |
| --- | --- | --- |
| `rules.js` `worlds.js` | every number; the kinds of place | |
| `stage.js` `level.js` `reach.js` | what holds feet; maps read and drawn from a seed; can the end be reached | |
| `hero.js` `blows.js` `foes.js` `play.js` | how he moves; blows and shots; what meets him; the rules put together, no picture | |
| `idea.js` | the one door for `data/game.json` | |
| `look.js` `strips.js` `ground.js` | the colours of the hour; the depth behind him; ground, ledges, things | |
| `rig.js` `figure.js` `beasts.js` | the skeleton, the men on it, the beasts, all drawn live | painted ones: `node tools/pack.mjs sheet <folder>` (`sheets.js`; not tried with real pictures) |
| `fx.js` `hud.js` | dust, sparks, numbers; the title, bars, menu, the phone's buttons | `fx.js`: its lines in `game.js` |
| `sfx.js` `music.js` | sounds and the song that goes round without a gap | the script lines in `index.html`: it plays silent |
| `loop.js` `input.js` `log.js` `save.js` | the bones, the same as in `starters/browser-2.5d` | |
| `bot.js` | plays by the same keys | its line in `index.html`, and those with `bot` in `game.js`; the tests play with it |
| `game.js` | the page: ties all this together | |

It goes in fixed steps, 120 a second, drawn between the last two: smooth at 240 Hz and the same game at 30. Measured on Robin's computer in
a hidden browser at 3440 by 1440: 210 to 240 pictures a second, 0.7 ms a picture. A new sound: a row in `tools/pack.mjs`, then `node tools/pack.mjs sounds`.

## Not tried

A real phone, a real finger, any browser but Edge, a player. Older iPhones may not play the `.ogg` sounds. Nobody has listened to the
mix: the sounds were chosen by name and brought to one loudness by the library's measured numbers.

## What comes next for a bigger game

- In `C:/dev/FapleGlory/Game Developer/`: `src/admin.js` (an Admin board to try numbers in the game), `docs/art-demands.md` and
  `docs/sound-demands.md` (sizes to order art and sound in), `docs/playtests.md` and `docs/lessons.md` (what Robin felt, and how it was asked).
- In `C:/dev/FapleGlory/Art Director/tools/`: `rig.js` with `rig/` (figures painted on a rig, written out as sheets this starter reads).
- Baldr's own pages: `C:/dev/Baldr/genres/platformer.md`, `C:/dev/Baldr/craft/level-design.md`, `C:/dev/Baldr/craft/movement-and-physics.md`,
  `C:/dev/Baldr/craft/camera.md`, `C:/dev/Baldr/craft/foes.md`, `C:/dev/Baldr/platforms/phone.md`.
