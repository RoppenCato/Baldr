# Models ready to take: people, beasts, trolls, trees, stones, houses, furniture, weapons

250 models in `.glb`, 65 MB, made for our own games (most for Skargard, a Viking survival game). **Look at the sheets first**, then copy the
files you want into your game's own folder; never build on the ones that lie here.

| Sheet | Folder | What |
| --- | --- | --- |
| `sheet_figures.jpg`, `sheet_heads.jpg` | `figures/` | the hero, folk with 27 heads, armour and furs worn over them, two trolls |
| `sheet_beasts.jpg` | `beasts/` | wolf, boar, deer, bear, reindeer, cow, sheep, goat, hen, dog, cat |
| `sheet_nature.jpg` | `nature/` | trees, bushes, flowers, stones, cliffs, a cave's mouth |
| `sheet_buildings.jpg` | `buildings/` | houses, town walls, fences, bridges, and `piece_...` to build houses of |
| `sheet_things.jpg` | `things/` | chests, barrels, beds, tables, fires, tools, food, carts |
| `sheet_arms.jpg` | `arms/` | swords, axes, spears, bows, shields, tools for the hand |

`index.json` says of each: size in metres (x, y, z), `low` (how far it goes below its nought), triangles near and far, bones, meshes, movements with
their seconds. `what.json` is the line of text each has; `looks.json` which meshes are worn together. After a new model:
`python library/tools/sculpt/index.py` makes the index and every sheet anew; `... index.py only=beasts` (or `arms`, `things` ...) the index and that one sheet, in a few seconds. The same after a model was changed.

**Into the Godot starter as a thing in the hand:** `library/tools/sculpt/to_shape.gd` makes `game/shapes/<name>.res` of a `.glb` (its first lines say how); then name it as `"shape"` in `game/data/weapons.json`.

## The rules they all keep

- Metres; y up; a figure looks along +z, his left hand is at +x; a man is 1.8 m. The nought is on the ground in the middle.
- **What is held has its nought in the grip**, the haft up +y, the edge towards +x. A shield's face looks up +y and its nought is where the fist holds it. `look.gd`,
  `_hold()`, in `library/tools/sculpt/look/` has the numbers that lay them in the hero's fist. What hangs has its nought at the hook, a pier's length at its deck.
- Trees, houses and rocks go on **below** the ground (`low`), so that they stand on a slope. Do not lift them up.
- **Two or three shapes in one file:** `oak.0` near, `oak.1` further off, `oak.far` as a speck. Godot names them `oak_0`, `oak_1`, `oak_far`. Draw one at a time; how
  far each reaches: `craft/models.md`.
- **No textures.** Colour lies in the corners (`COLOR_0`, linear). In Godot the material needs `vertex_color_use_as_albedo`; Three.js does it by itself. Only needles and
  the trolls' hair carry a small picture that cuts them out (`"cut": true`): keep the alpha test on.
- In `nature/` the colours' alpha says how much a corner swings in the wind (0 the trunk, 1 a leaf's tip): use it in a shader, never as see-through. On the needles it is 1
  everywhere; use `uv.x`, how far out on the twig.
- Files use small numbers (normals as bytes, turns as 16 bits). Read right by Godot 4.8 and Blender 5.2; Three.js 0.187 reads the same with a plain `GLTFLoader` (hero, bear, oak, sword, house, well and armour opened). **A reader of your own must heed `byteStride`** (normals are 3 bytes, 4 apart), or figures look like chrome, with no error.

## Dressing the figures

`hero.glb`, `people.glb` hold every garment at once: **show only what is worn** (`looks.json`). Clothes from `armour.glb` and `furs.glb` go on the same bones: in Godot hang
the mesh under his skeleton with its skin bound **by bone names** (`look.gd`, `_over()`, twenty lines; the skirts have four bones of their own that must be added), in Three.js
the same way (tried with the armour in 0.187): `new Skeleton(his bones by name, the piece's own boneInverses)`, then `bind(skeleton, new Matrix4())`; a bone he lacks is cloned onto the parent of the same
name; `frustumCulled = false`. The loader drops the dot: `oak.0` is found as `oak0`. Wear `boundLegs_trim` with `boundLegs`, or the shin is bare.

- **Dyes:** `tunicA tunicB dress robe trousers cloak apron` and most of the armour are painted pale so that a colour can be laid over them (multiplied). Colours that look like cloth:
  madder `8c3a2c`, woad `3f6d8a`, weld `c39a3e`, moss `6f7f44`, walnut `7a6a55`, slate `5c6f84`, soot `4a4742`, linen `c9b48c`.
- **Hair comes through a helm** (the nasal helm: all of `body` wholly above y 1.755 left out clears it). Leave out the head's triangles above the helm's rim when one is put on (`starters/godot-3d/game/src/body/`), or draw a hood.
- `fistR` and `looseR` are two right hands, closed and open: one at a time.

## Movements

The hero has 44, the folk 49, among them `drink`, `eat`, `talk`, `greet`, `bless`; a beast 7 to 10. All play in their place: the game moves the body. One second is thirty poses.

| For | Movements | Made for |
| --- | --- | --- |
| Going | `sneak_walk` `walk` `jog` `run` `sprint` | 1.6, 1.6, 2.9, 4.4, 6.8 m a second; play them quicker or slower with the real speed |
| Fighting, one chain | `ready cut cut_back thrust heavy guard flinch fall_back getup dodge_long cast` | all begin and end in `ready`; the strike lands at .30 .27 .27 .60, a spell leaves at .47 |
| Fighting, the older ones | `attack1 attack2 overhead block dodge hit death` | |
| Work | `chop mine bow_draw bow_shoot row swim tread pickup interact carry` | |
| Rest | `idle idle_look sit sit_ground lie laydown sleep standup lean tend` | |

**Where they come from:** `attack1 attack2 chop mine hit death bow_draw bow_shoot standup` are Mixamo's (Adobe), tidied by us; `block overhead dodge` are ours over Mixamo's
stance; all the rest is ours, written with `library/tools/sculpt/`. Robin's word (2026-12-29): "It is ok to use the mixamo things that are good."
**Borrowed ones, free for any use:** `figures/borrowed.glb` (1.6 MB, bones and 84 movements, no body) is Quaternius' Universal Animation Library 1 and 2, the free parts (CC0), laid on our bones by `library/tools/sculpt/borrow.py`. Onto a figure, those you want and no more (in `library/tools/sculpt/`):
`python -c "from moves import *; b = Figure('../../models/figures/borrowed.glb'); f = Figure('your.glb'); lend(b, f, ['Walk_Carry_Loop', 'Farm_Harvest']); f.save('out.glb')"`

| For | Movements | |
| --- | --- | --- |
| Work | `Farm_Harvest Farm_PlantSeed Farm_Watering Fixing_Kneeling Push_Loop Walk_Carry_Loop TreeChopping_Loop Chest_Open PickUp_Table Interact Consume` | carrying is made for 0.65 m a second, pushing for 0.3 |
| Rest and talk | `Sitting_Enter Sitting_Idle_Loop Sitting_Talking_Loop Sitting_Exit LayToIdle Idle_Loop Idle_Talking_Loop Idle_FoldArms_Loop Idle_No_Loop Yes Idle_Rail_Loop Idle_Rail_Call Idle_Torch_Loop Idle_Lantern_Loop Idle_TalkingPhone_Loop Dance_Loop` | `Rail`: leaning on a rail, a counter |
| Going | `Walk_Loop Walk_Formal_Loop Jog_Fwd_Loop Sprint_Loop Crouch_Fwd_Loop Crouch_Idle_Loop Swim_Fwd_Loop Swim_Idle_Loop Zombie_Walk_Fwd_Loop` | 1.0, 1.0, 5.4, 8.3, 0.75, swimming 2.2, the dead 1.05 m a second |
| Leaps and rolls | `Jump_Start Jump_Loop Jump_Land NinjaJump_... Roll Slide_Start Slide_Loop Slide_Exit ClimbUp_1m` | a roll 5 m in 1.5 s, a slide starts with 4 m in 0.8 s, up a metre in 0.67 s |
| Fighting | `Punch_Jab Punch_Cross Melee_Hook Sword_Regular_A _B _C (with _Rec, the way back) Sword_Regular_Combo Sword_Heavy_Combo Sword_Dash Sword_Block Sword_Attack Shield_... OverhandThrow Hit_Chest Hit_Head Hit_Knockback Death01` | long on the way: play them quicker, or take ours |
| Others | `Spell_Simple_... Pistol_... Driving_Loop Zombie_Scratch Zombie_Idle_Loop` | |

They do not know our closed fist nor a haft in both hands, and a cloak's bones stand still in them (bent over he has it straight out behind): let the game hang the cloak. Looked at in pictures and measured, not yet in a game.
**More of Mixamo's:** Robin downloads them himself, signed in as himself (FBX for Unity, without skin, 30 a second); the AI never signs in anywhere. Or write one: `craft/animation.md`.

## When a file is too heavy or too light

- Lighter, for a phone: `library/tools/sculpt/lighten.py` (triangles, meshes and movements left out), or `npm run squeeze` in `starters/web-3d`.
- Triangles: the hero 100,000 to 120,000 dressed (one of him, close to the eye, on a computer), a villager 17,000 to 26,000, a beast 5,000 to 38,000, an oak 32,000 near, 3,500
  further off, 700 as a speck, a house you can enter 36,000.
- Something close to what you need: open it in Blender, or write the new one from the example that is nearest (`library/tools/sculpt/README.md`).
