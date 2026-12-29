# The library: sounds, music, models, rigs and clips ready to take

Robin, 2026-12-22: "there should be easy accessible rigs, sounds, animations etc there." These are copies of what the earlier
games made. A new game copies from here into its own folder and changes its own copy; nothing here is moved or renamed.

```
library/sounds.html              open it in Chrome or Edge: search, hear, copy a sound's path
library/sounds/index.json        the same list for a script: group, name, use, gain, seconds, loud, loop, files
library/tools/find.mjs           finds a sound by a word
library/sounds/CREDITS.md        where every sound comes from, and its licence
library/models/                  models and the shared movements, with their own README
library/rigs/                    the older games' Blender files and the scripts that built them
library/tools/                   what fills and rewrites all this; sculpt/ makes bodies
```

## Sounds and music

1,336 sounds, 3,303 files. **Look in `world/`, `western/` and `music/` first**: they are the newest and best, cut and layered from
recordings (Robin, 2026-12-28, of the Skargard set they come from: "The new music and sounds are great."). All of these are .ogg.

| For | Where |
| --- | --- |
| **Steps** on twelve grounds, jumping, landing, swimming | `world/steps/` |
| **Fighting:** swings, hits by weapon and by armour, blocks, four parries, warnings before a blow | `world/fight/` |
| Bows, crossbows, thrown spears and axes | `world/bow/` |
| **Guns** near and far, and all their handling; bullets, falls; knife, dynamite, lasso, harpoon | `western/guns/`, `impacts/`, `blades/` |
| Wood, stone, ore, ice, building, crafts | `world/work/` |
| Doors, gates, chests, bags, coins; glass and crates that break, carts | `world/doors/`, `western/things/` |
| Menus, a book, a quest given and done; short tunes for a find | `world/menus/`, `western/stings/`, `zite/ui/game/` (chips, cards, dice, buy and sell) |
| **Animals, birds and insects** | `world/beasts/`, `world/birds/` |
| **Monsters**, five kinds with step, breath, warning, blow, hurt and death; 58 cartoon ones | `world/monsters/`, `zite/<land>/game/` |
| Weather, water, boats, fire | `world/weather/`, `water/`, `fire/`; fishing in `survival/fishing/` |
| **Places** that go round: harbour, market, street, tavern, church, winter town, deep cave | `world/places/` |
| Men's voices without words | `world/voices/` |
| Magic and powers | `world/magic/`, `survival/runes/`, `zite/talents/game/` |
| Trains, horses | `western/machines/` |
| **Engines** at any revs (cars, V8, V10, motorbike, van, bus, boats) with the code that plays them; road, wind, tyres, crashes, horns | `driving/engines/` with `driving/engine.js`, `driving/road/` (some must be credited: `driving/CREDITS.md`) |
| **Music that comes and goes:** 35 pieces of 40 to 60 s for thirteen moods and places | `music/calm/` |
| **Songs that go round:** title, journey, sea, village, night, mountain, cave, danger, battle, rite; three snappy western ones | `music/songs/`, `music/western/` |

**To use them:** copy the files with their lines from the set's `set.json`. `gain` makes a pack's sounds sit right beside each
other (it may be above 1: turn the whole pack down if your engine stops at 1). `loop` ones go round without a seam;
`rest` is how many seconds of silence follow a calm piece. **`loud`** (in `index.json`) is how many seconds each take needs before it is
really heard: what answers a press needs one under 0.03. Files ending in `_1`, `_2` are takes of one sound: play them in turn,
never the same twice running. Copy the credit lines too. How to use sound well: `craft/sound.md`, `craft/music.md`.

**To find one by a word:** `node library/tools/find.mjs roar monster` prints place, takes, length, `loud` and what it is; `--quick`, `--loop`, `--json`.

**To take them into a game**, with levels and credit lines: `node "studios/Sound Director/tools/fetch-common-sounds.mjs" step_grass hit_leather music/calm --to <folder>`.

**Not here:** spaceships, robots, lasers, sport, spoken words. Make or find them: `craft/sound.md`.

**A new pack** goes in `sounds/<pack>/<set>/` with a `set.json`; the page picks it up when it is rebuilt.

## Models

`models/` holds bodies, beasts and things as .glb with the movements they share; its own README tells which and how.

## Rigs and clips

Every `.blend` below was opened in Blender 5.2.3 on 2026-12-22 (they were saved with 5.2). Double-click one to open it;
`render.py` in the Art Director's `blender/` folder renders any of them. Copy a file into the new game before changing it.

| File in `rigs/survival/` | Skeleton (bones) | Clips |
| --- | --- | --- |
| `boar`, `bear`, `moose`, `wolf`, `snake` | its own (18 to 21) | 7 each: idle, walk, run, windup, attack, hit, death |
| `deer.blend` | deerRig (19) | 5: idle, walk, run, hit, death |
| `draugr`, `troll_boulder`, `troll_forest`, `troll_maw`, `troll_three` | its own (21 to 28) | 7 each: idle, walk, windup, attack, shield, hit, death |
| `huldra`, `nacken`, `bysen` | its own (19 to 22) | 5 each: idle, walk and three of their own (hit, death, call, play, chop, hide, stump) |
| `hero.blend`, `hero2.blend` | HeroRig (18) | idle, walk (the hero built by hand, before Mixamo) |
| `rocks.blend` | none | 297 rock meshes |
| `hero2_rigproxy.fbx`, `hero2_tpose.fbx` | none | the bodies that were uploaded to Mixamo's rigger |

| File in `rigs/survival/mixamo/` | Skeleton (bones) | Clips |
| --- | --- | --- |
| `hero2_mixamo.blend` | Mixamo (20) | 20: attack1, attack2, block, block_walk, bow_draw, bow_shoot, chop, death, drink, hit, idle, idle_look, interact, mine, pickup, run, sit, sitdown, standup, walk |
| `people.blend` | Mixamo (20) | 25: the hero's, and carry, carry_walk, hammer, kneel, saw, sit_work |
| `hero2_grip_test.blend` | Mixamo (20) | 18 |
| `hero_*.fbx` (18) | Mixamo's | one clip each, as downloaded (FBX, 30 fps); `README.md` there names each as Mixamo calls it |

**Mixamo.** Every humanoid bound to that skeleton plays every clip. Its movements may be used, also in
a public repo (Robin, 2026-12-29: "It is ok to use the mixamo things that are good"). This folder is filled by the collector
on a computer that has the Survival game, and stays out of git only for its size. For more clips Robin signs in at mixamo.com
himself, never the AI, and downloads with the same settings (FBX Binary, 30 fps, no keyframe reduction, In Place for walks
and runs, Without Skin); `hero2_proxy.py` and `mixamo_bind.py` do the rest.

**The scripts that build rigs.** `rigs/builders/survival/` has the Survival game's 56 (the hero, the people, trolls,
beasts, the snake, a hen, sea life, props, the cloak, the gaits); `rigs/builders/drok/` has Drok's 20 (hero, people,
beasts, a crab, a gull, gear, a town). The template's own pipeline is `studios/Art Director/blender/`; the 2D rig for
drawn figures is `studios/Art Director/tools/rig.js`.

**Rigify.** Blender's own rig generator is in the install (tested on 2026-12-22: a full human rig generated). Eight ready
skeletons: human, basic human, basic quadruped, wolf, cat, horse, bird, shark. In Blender: Edit, Preferences, Add-ons,
tick Rigify; then Add, Armature. It gives a skeleton with controls and no motion.

## Keeping it current

```
node library/tools/collect-sounds.mjs        Skargard's and Shooter's best sounds and music, under plain names
node library/tools/collect-driving.mjs       MrDriver's engines and road, cut anew from its recordings
node library/tools/collect-library.mjs       the older games' sounds and rigs
node library/tools/build-sound-board.mjs     then this: rewrites sounds.html and sounds/index.json
```

They only read the games' folders beside Baldr, and skip a game that is not on this computer. To add another game's best, add its
lines to the lists at the top of `collect-sounds.mjs`: new name, name in the game, what it is.

`library/tools/sound-cut.mjs FILE` reads a recording nobody here can hear: how loud along its length, its notes, how fast it repeats, where it is steady. `sound-lib.mjs` beside it cuts loops.
