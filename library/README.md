# The library: sounds, rigs and clips ready to take (2026-12-22)

Robin, 2026-12-22: "there should be easy accessible rigs, sounds, animations etc there." So the template carries copies
of what the earlier games made. The originals stay in their games and are never moved or renamed; a new game copies
from here, then changes its own copy.

```
library\sounds.html              open it in Chrome or Edge: search, play, copy a sound's path
library\sounds\index.json        the same list for a script or a studio to read
library\sounds\survival\<set>\   the Survival game's eleven sets (WAV, with each sound's json and the set's NOTES)
library\sounds\zite\<set>\       Zite's fourteen sets (OGG in each set's game\ folder, with json, the Sonic Pi source, NOTES)
library\rigs\survival\           rigged Blender models with their clips
library\rigs\survival\mixamo\    the Mixamo skeleton, clips and bound models (on this machine only; git ignores it)
library\rigs\builders\           the scripts that built them (the Survival game's and Drok's)
library\tools\                   collect-library.mjs fills the library; build-sound-board.mjs rewrites the page
```

## Sounds

657 sounds, 1,035 files. Type a word on `sounds.html` (tap, hit, rain, chest, dice, crab), pick a group, click a number to
hear that variation, click **path** to copy where the file is.

| For | Sounds | Where |
| --- | --- | --- |
| Menus and interface: taps, sheets opening and closing, buy and sell, gold, chips, cards, dice, chests, level up, steps on six grounds, a talk window, a book | 96 | `sounds\zite\ui\game\`, `sounds\survival\ui\` |
| Hits and fighting: swings, weapon swishes, light and heavy hits, blocks, a parry, a crit, dodges, heals, potions, victory, defeat, a bow | 143 | `sounds\zite\fight\game\`, `fight-classes\game\`; `sounds\survival\combat\`, `flesh\`, `free\`, `bow\`, `robin\` |
| Abilities and magic: war cries, lightning, traps, runes, fire, class talents | 156 | `sounds\survival\runes\`, `sounds\zite\talents\game\` |
| Creatures: attack, hit, die and surge for 58 monsters and bosses; four beasts' pain cries | 211 | `sounds\zite\<land>\game\` (ten lands), `sounds\survival\flesh\` |
| Weather and water: rain in four kinds, thunder, gusts, splashes, steps on snow, mud, wet sand | 10 | `sounds\survival\weather\` |
| Boats: oars, sails, a creaking hull, a keel on sand | 8 | `sounds\survival\ships\` |
| Fishing: cast, plop, bite, reel, splash, snap, land | 27 | `sounds\survival\fishing\` |
| World and tools: chop, clink, a tree falling, a log's thud, a box breaking, a wave | 6 | `sounds\survival\free\`, `chapter1\` |

Each sound's `.json` and each set's `NOTES.md` say what it is for, its gain and Robin's verdict. The credits and licences
are in `sounds\survival\free\CREDITS.md` and the sets' notes; the Survival sets' picks and candidates are listed in
`studios\Sound Director\library\INDEX.md`.

**Taking sounds into a new game.** By name, the Survival game's:
`node "Sound Director/tools/fetch-common-sounds.mjs" --list`, then `... hit swing parry thunder --to out/sfx/library`
(it reads the Survival game's own folders where they exist, else the copies here). Any other sound: find it on the
page, copy the file. Then re-level the copy against the new game's anchor and write where it came from.

**The four studio sets here are the game's picks.** `combat`, `chapter1`, `flesh` and `ui` were unpacked on the laptop
from the Survival game's bundle (`assets\sfx\combat.js`), byte for byte: every sound the game plays. The studio's full
folders with the candidates Robin did not pick are on the PC (`C:\dev\SG\Sound Director\out\sfx\`); running the
collector there copies them in over these.

**Not here:** driving sounds (engines, skids, horns: no game has made them yet, and the MrDriver repo on GitHub is
empty); bells, tills and chimes; music (it stays with its game: Zite's in `C:\dev\Zite\Sound Director\out\music\`, the
Survival game's in `C:\dev\SG\Sound Director\out\music\`); the raw free packs the picks were cut from (Kenney's RPG Audio
and Impact Sounds, OpenGameArt's melee sounds, all CC0). A new pack goes in `sounds\<pack>\<set>\`; the page picks it up
when it is rebuilt.

## Rigs and clips

Every `.blend` below was opened in Blender 5.2.3 on 2026-12-22 (they were saved with 5.2). Double-click one to open it;
`render.py` in the Art Director's `blender\` folder renders any of them. Copy a file into the new game before changing it.

| File in `rigs\survival\` | Skeleton (bones) | Clips |
| --- | --- | --- |
| `boar`, `bear`, `moose`, `wolf`, `snake` | its own (18 to 21) | 7 each: idle, walk, run, windup, attack, hit, death |
| `deer.blend` | deerRig (19) | 5: idle, walk, run, hit, death |
| `draugr`, `troll_boulder`, `troll_forest`, `troll_maw`, `troll_three` | its own (21 to 28) | 7 each: idle, walk, windup, attack, shield, hit, death |
| `huldra`, `nacken`, `bysen` | its own (19 to 22) | 5 each: idle, walk and three of their own (hit, death, call, play, chop, hide, stump) |
| `hero.blend`, `hero2.blend` | HeroRig (18) | idle, walk (the hero built by hand, before Mixamo) |
| `rocks.blend` | none | 297 rock meshes |
| `hero2_rigproxy.fbx`, `hero2_tpose.fbx` | none | the bodies that were uploaded to Mixamo's rigger |

| File in `rigs\survival\mixamo\` | Skeleton (bones) | Clips |
| --- | --- | --- |
| `hero2_mixamo.blend` | Mixamo (20) | 20: attack1, attack2, block, block_walk, bow_draw, bow_shoot, chop, death, drink, hit, idle, idle_look, interact, mine, pickup, run, sit, sitdown, standup, walk |
| `people.blend` | Mixamo (20) | 25: the hero's, and carry, carry_walk, hammer, kneel, saw, sit_work |
| `hero2_grip_test.blend` | Mixamo (20) | 18 |
| `hero_*.fbx` (18) | Mixamo's | one clip each, as downloaded (FBX, 30 fps); `README.md` there names each as Mixamo calls it |

**Mixamo.** Every humanoid bound to that skeleton plays every clip. The folder is filled by the collector from the
Survival game on this machine and is never committed (Robin's rule: never put raw Mixamo files in a public repository).
For more clips Robin signs in at mixamo.com himself and downloads with the same settings (FBX Binary, 30 fps, no
keyframe reduction, In Place for walks and runs, Without Skin); `hero2_proxy.py` and `mixamo_bind.py` do the rest.

**The scripts that build rigs.** `rigs\builders\survival\` has the Survival game's 56 (the hero, the people, trolls,
beasts, the snake, a hen, sea life, props, the cloak, the gaits); `rigs\builders\drok\` has Drok's 20 (hero, people,
beasts, a crab, a gull, gear, a town). The template's own pipeline is `studios\Art Director\blender\`; the 2D rig for
drawn figures is `studios\Art Director\tools\rig.js`.

**Rigify.** Blender's own rig generator is in the install (tested on 2026-12-22: a full human rig generated). Eight ready
skeletons: human, basic human, basic quadruped, wolf, cat, horse, bird, shark. In Blender: Edit, Preferences, Add-ons,
tick Rigify; then Add, Armature. It gives a skeleton with controls and no motion.

## Keeping it current

```
node "C:\dev\2D game template\library\tools\collect-library.mjs"
node "C:\dev\2D game template\library\tools\build-sound-board.mjs"
```

The first copies in whatever the games on this machine have that the library lacks or holds an older copy of, and
deletes nothing. The second rewrites `sounds.html` and `sounds\index.json`. Then commit; pushing is Robin's to say.
