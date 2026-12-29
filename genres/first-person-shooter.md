# First-person shooter

Through his own eyes, a gun in the hand, men who shoot back. Robin's own is the shooter (a western in a browser, nine levels with a boss each); the numbers are from it.
The pages it leans on: `craft/level-design.md`, `craft/foes.md`, `craft/camera.md`.

## Its heart

**See, decide, aim, and it falls.** Half a second between seeing a man and his falling, and in it a choice: which one first, from where, with what. The gun is the main character: its weight, its kick, its voice.

## The smallest loop, built first

One street: a saloon, a stable, a roof. A six-shooter and a coach gun. Five men who do not all come at once. A thing to fetch at the far end. Four minutes. `concepts/examples/dust-and-iron.json` is a round of this kind as a file.

**Good means**: he fires at the sign outside the saloon for a minute, for pleasure. Then: he fell once and knows why.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | Mouse, walking, jumping, stepping up, heaving over | the empty street is pleasant to run about in |
| 2 | One gun: picture, kick, sound, flash, the mark where it hits | the sign |
| 3 | One man: sees, shouts, seeks cover, aims, shoots, falls | he can be read from 20 m |
| 4 | Three men who take turns | two at most aim at once |
| 5 | Health, rounds, reload, picking up | |
| 6 | The level as parts, saves, the mark that shows the way | he never asks where to go |
| 7 | The second gun, then all in one table | each is the best at something |
| 8 | The boss with one idea | |
| 9 | The second level, one new thing in it; then a quiet place between them | |

## Starting numbers

| What | Number |
| --- | --- |
| view, mouse | 95° wide at 16 to 9; 0.0022 radians a dot |
| run, sprint, crouch | 5.4, 7.4, 2.6 m/s; jump 1.05 m, heaves over 1.45 m |
| he, they | 100 health; gunman 60, rifleman 50, shotgunner 85, boss 470 to 780 |
| **seconds to fell a common man** | 0.4 to 0.8 at the gun's own distance |
| from seeing to aiming, aiming, between shots | 0.6 to 1.1 s, 0.85, 1.6 to 2.6 |
| aim at once | one, two or three, by how hard it is set |
| a shot wakes, a shout fetches | 14 m, 9 m |
| who notices nothing | takes half as much again |
| saved | 1.5 s after a part when it is quiet; he gets up with at least 60 health and 18 rounds |
| a level | 8 to 12 minutes for him; 10 to 25 men; 1 or 2 new guns |

**The guns**, all in one table (harm, seconds between, rounds, spread in degrees, where it fades):

| Gun | Harm | Every, s | Rounds | Spread | From, to, down to | Second use (right button) |
| --- | --- | --- | --- | --- | --- | --- |
| six-shooter | 34, head 2.5 times | 0.40 | 6 | 0.7 | 22 m, 60 m, half | fans all six, 0.13 s, 4.2° |
| repeater | 62 | 0.62 | 12 | small | far | sights, 0.52 of the view in 0.16 s |
| coach gun | 9 pieces of 11 | | 2 | 4.6 | 7, 24, a fifth | both barrels |
| sawn-off | 12 pieces of 11 | | 2 | 8.5 | | throws men down within 5.5 m for 2 s |
| scoped rifle | 150 | slow | | none | | the glass, 0.22 of the view; bolt and load 1.5 s |
| heavy revolver | 92, goes through | 0.72 | | | | |
| knife | 55, from behind four times | lands 0.12 | | | 1.9 m | thrown |

- **Kick is in the picture, never in the aim**: six-shooter 1.6°, coach gun 3.6, both barrels 5.7, back in 0.25 s. Robin wanted it felt and the aim left smooth; 0.8 was not noticed.
- **The second use** gives every gun two characters.
- **Rounds in three kinds** for all guns, so that nothing found is useless.
- **Keys**: 1 to 9, the last used on Q, the wheel. A found gun is kept for good.

## What carries it

- **Sound is half the gun**: a crack, a body, a tail that says how large the room is. Several of each; the last round sounds hollow (`craft/sound.md`).
- **He sees that he hit**: dust from the coat, a jerk of that limb, a small mark in the cross; another for the head.
- **Men talk**: they shout before they do. That is the warning.
- **Things break where they are hit**: bottles, lamps, planks, a rope with something heavy on it.
- **Each level has its one thing**: the train, the flood, the bank, the ship.
- **No swaying head, no shake.**

## Taking from Baldr

`starters/web-3d/` with `"view": "eyes"`: a link, and a phone too. A level with rooms needs boxes, a net of squares and a reader that refuses broken levels: how, in `craft/level-design.md` and `craft/movement-and-physics.md`.
On Robin's computer the shooter holds them working (read only: `src/sim/collide.js`, `src/sim/way.js`, `src/sim/parts.js`, `src/sim/level.js`, `src/data/weapons.js`, `tools/guns.mjs`, `tools/walk.mjs`). `library/sounds/western/` for guns and boots.

## What goes wrong

| What | Mend |
| --- | --- |
| "Enemies are too many and attack you too fast. You get swarmed" (Robin) | fewer, the first one alone, a shot fetches only the near ones |
| Robin got lost in the mountain town, with thirteen lines telling him the way | a gold mark on the ground at the farthest point of the way he can see |
| "It only takes like 5 min to clear a level" | more to do, not more metres |
| Doors a metre wide: no foe ever came in | 1.2 m |
| Fences 5 cm over the jump | nothing within 10 cm of it; he heaves himself over |
| One gun best everywhere | the table by distance, 2 to 50 m, before the third gun is drawn |
| The bridge in the open where everybody dies | something to stand behind |
| Four white dots were the clue to where the swimming boss was | judge a clue from where he stands |

## Three ways to make it one's own

1. **Six shots, and that is all**: each round is a named one, loaded by hand between fights; every room is a riddle of six.
2. **He plays the same ten minutes** from the eyes of the sheriff, the robber and the boy on the roof.
3. **The town answers**: who was spared opens a door in the next level, who was robbed bolts it.

## Testing it

- **The guns' table**: every gun at 2, 6, 12, 25 and 50 m, seconds to fell a man of 60, the middle of 25 tries. "Best nowhere needs a use, best everywhere needs a limit."
- **The way through each level**, each lock shut alone, the dull and the deadly stretches (`craft/level-design.md`).
- **A bot on 16 seeds**: time, falls, where, with what in its hand; beside it the wanderer.
- **By eye** through the gun's sights at full size: does it stand in the hand, does it hide the target?
- He needs two to three times the bot's time.

## To ask him

1. Slow and heavy guns, or fast and light? 2. Levels with an end, or one open land? 3. May one go quietly? 4. How much blood?
