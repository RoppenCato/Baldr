# Making models

From an idea to a thing standing in the engine. **Look in `library/models/` first**: 249 are ready, with movements. Movements: `animation.md`. The tools: `library/tools/sculpt/README.md`.

## Which way to make it

| Way | Take it when | Time | Where |
| --- | --- | --- | --- |
| **From the library**, dyed, scaled, dressed anew | nearly always first | minutes | `library/models/README.md` |
| **Sculpted by script** (soft forms melted together, painted on the corners, `.glb`) | bodies, beasts, trees, furniture, anything seen close | 10 minutes to 2 hours | `library/tools/sculpt/`, its three examples |
| **Made in code in the engine** (boxes, turned and swept shapes, instances) | houses, roads, fences, walls, cars, anything built of parts or following the land | minutes | `starters/driving-3d`, `starters/web-3d/src/view/` |
| **By script in Blender with its own modifiers** | bevelled hard things, arrays, cloth that hangs | as sculpted | `library/rigs/builders/` |
| **Drawn** (SVG or canvas, parts on pivots) | a flat game | an hour | `studios/Art Director/docs/techniques.md` |
| **A model turned into a sheet of pictures** | a flat game that wants many headings and good light | an hour more | `studios/Art Director/docs/3d-to-sprites.md` |

Never by hand with a mouse: a script can be run again with one number changed, and that is how a model gets good.

## How a body is sculpted

1. **A picture of the real one beside you**, from the side and the front. Measure on it: a man is 7.5 heads tall, eyes at half the head, hands to mid thigh. A game hero looks right at 6.5 to 7 heads.
2. **Large forms, melted into one skin.** Chest, belly, hips, limbs as chains of round forms with a soft seam. Balls set beside each other look like a doll. **A leg is one smooth line from hip to hoof**: pieces laid end to end swell at each joint.
   **A beast gets its own proportions, not another's with new numbers.** A cat built from the dog reads as a small dog (Skargard, Robin saw it at once): measure back, neck, legs, skull and tail anew. Then start as a copy of `library/tools/sculpt/cat.py`: rig, coat and movements in one script, 18 seconds to make.
3. **Look at it in black from the side.** Not until the outline is right does anything small go on.
4. **Second forms:** shoulder blade, kneecap, brow, folds that hang from where cloth is held.
5. **Clothes are skins of their own**, 10 to 13 mm outside the body and pushed straight out from it; a belt presses in. A skirt has to be wide enough for the thighs at a run, and its hem follows them (0.88 of their turn worked).
6. **Paint by place, by the way the surface faces, and by noise**: lighter above, darker and cooler below; dark where things meet (`ao`); worn at edges, dirty low down.
7. **Eyes make or break it.** A lid over the top of the iris and a brow, or it stares. A white glint. In shade the white is grey, not white.

**Hair and fur:** only where it reads as hair (ruff, back, throat, tail); single tufts on a smooth side look like chips. Each tuft goes whole with its root on the bones, or it tears when the head goes down. The neck's end is thinner than
the head it goes into. Fur stands off the legs or they look like a man's skin. A mane that stands makes a lion.

**No two alike:** for people, change the skull (jaw, brow, nose, cheek), then age, then build, then hair, then colours. Changing only the colours gives brothers.

## Bones and weights

- **One skeleton for all people**, named as Mixamo's; then every movement fits everybody. The library's has 35 bones, folk with skirts four more.
- **Weights are reckoned** from the nearest bone's line and then smoothed (`weigh` in `glb.py`), four to a corner. Wrong in known places, said outright in the script: a tunic's hem goes by height and side, antlers by the skull alone.
- **Spread a bend.** A deer's neck over 37 cm; a sharp seam folds the skin through itself at grazing.
- **A long skirt when he sits** stands out like an open bucket. Four small bones on the thighs let the cloth sink between the legs (`lapL`, `tailL` ...; `_lap()` in `starters/godot-3d/game/src/body/fig.gd`).
- **What is held has its nought in the grip, haft up +y, edge to +x**, and hangs under the hand's bone. The same for every tool, and no tool needs numbers of its own.
- **Names are a promise.** The game finds meshes, bones and movements by name: add, never rename.

## How many triangles

For a computer with a good card (3440 by 1440, RTX 5070 Ti, 100 a second). A phone takes a tenth.

| Thing | Near | Further | Far |
| --- | --- | --- | --- |
| the hero, dressed | 100,000 | | |
| people | 17,000 to 40,000 | the engine's own coarser steps (`generate_lods` in the import script) | |
| a beast | 24,000 to 80,000 | the same | |
| oak, full leaves | 32,000 (looked as good as 107,000) | 3,500 to 20,000 past 28 to 40 m | 300 to 700 past 165 m |
| a house you can enter | 36,000 | 3,000 | |
| barrel, chest | 2,500 | 400 | |
| a man in a browser on a phone | 3,700 to 4,500 | 2,000 past 24 m | |

- **Counting triangles is the second thing to do.** First count things drawn one by one: a thousand of the same tree are **one** draw as instances (`MultiMesh`, `InstancedMesh`).
- **Without textures the net itself must carry the paint.** A tree of 9,700 triangles looked "Like it has no textures" (Robin); at 63,000 with bark and leaves it was a tree.
- **The far shape is made from the near one** (`lighten.py`, or the script run with other numbers), never balls and cones on sticks. The change melts over about 6 m (`lessons/3d.md`).
- **Leaves:** keep fewer and make each larger; do not thin them, or they become splinters. Needles are cut out of small cards by a picture's alpha, with the alpha test, never blended.

## Into the engine

**The file:** `.glb`, metres, y up, facing +z, nought on the ground. Colour in `COLOR_0`, linear, 16 bits a number (8 bits show steps in the dark). Small numbers make it half as large: weights and normals as bytes, turns as 16 bits, one key for a bone
that does not move. `glb.py` does all of it.

| | Godot 4.8 | Three.js |
| --- | --- | --- |
| colour in the corners | the material needs `vertex_color_use_as_albedo`; do it in an import script | by itself |
| after a file changed | `--headless --import` once, or the old one is shown | reload without the cache |
| going round | say which clips loop, in the import script | `clampWhenFinished` for the others |
| names | `oak.1` becomes `oak_1` | dots are taken out of bone names |
| clothes from another file | bind the skin by bone **names**, add missing bones (`library/tools/sculpt/look/look.gd`, `_over()`) | `mesh.bind(skeleton)`, not tried |
| many figures alike | `starters/godot-3d/game/src/body/fig.gd` | `SkeletonUtils.clone` |

Godot's import scripts: `starters/godot-3d/game/models/import.gd`. Smaller files for the net: `npm run squeeze` in `starters/web-3d`.

## Things that make a thing look real

- **It has a thickness.** Boards 3 to 5 cm, not paper; a wall 20 cm; a door stands in a frame.
- **It is made of parts that somebody put together**: planks with gaps, pegs, a rope round the joint, a lid that lies on something. Ask how it was built and build it so.
- **One thing is wrong with it**: a plank split, one shutter askew, a patch. One, not ten.
- **Roots, posts and stones go 0.3 to 0.4 m into the ground**; houses have a footing of 1.6 m for slopes.
- **Branch ends are thin** (4 mm or less), or a tree is a hand of sausages.
- **A lamp has a dish, a fire has logs, a pot hangs on something.**
- **Leave room above.** The first shield is plain: "the starting shield looks too good ..." (Robin).
- **Portraits come from the figure itself** (`library/tools/sculpt/portrait/`), so the picture in the talk is the one who stands there.

## Monsters

One mass with a clear gesture, the face low and small in it. Its own skeleton and outline for each kind, known in black. Nothing symmetrical. Hair in long locks that hang. Never a smile. Dread comes from standing still: first a sound, then the
eyes, then the shape, the face last (Skargard's trolls; Robin: "scary and creepy as crazy in the caves"). Make some far too big for the picture.

## Before it is called done

Six sides and in black (`look.py turn`) · beside a man (`post=1`) · in the game's own light at noon and by night · with every movement it has (`look.py clips`) · from where the player's eye is · how much the frame costs with twenty of them.
