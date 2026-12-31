# Models, movements and pictures made by script

Python only: no modelling by hand, no textures, no accounts. How to think while making them: `craft/models.md`, `craft/animation.md`. Needs Blender 5.2 (its Python has
numpy) for making shapes, plain Python with numpy and Pillow for movements and pictures, Godot 4.8 for the pictures (`$GODOT`, or found by itself).

| File | What it does | Try it |
| --- | --- | --- |
| `example_barrel.py` | **start here for a thing:** a barrel in three shapes, near to far | `blender -b --factory-startup -P example_barrel.py -- barrel.glb` |
| `example_figure.py` | **start here for a body:** a man from nothing, with walk, run, cut, guard; 4 seconds to make | the same, `-- man.glb` |
| `staffs.py` | **start here for a thing in the hand:** two staffs with grip, bands, a cut stone, and a far shape | the same, `-- <folder>` |
| `kit.py` | distance fields grown together into one skin, noise, painting by place | |
| `parts.py` | boards, logs, ropes, cobbles, leaves, needles, fur, bark, the dark in the corners (`ao`), `lash` and `grip` for hafts | |
| `glb.py` | reads and writes `.glb`: `still()` for things, `figure()` for bodies, weights reckoned (`weigh`) | |
| `moves.py` | poses in metres and degrees to a movement in the file; `lend()` gives one figure another's movements | its first lines tell how a pose is written |
| `borrow.py` | movements of Quaternius' free library (Unreal's bones) on ours; so `figures/borrowed.glb` was made | `python borrow.py UAL1_Standard.glb hero.glb out.glb only=Push_Loop` |
| `gait.py` | walks and runs whose feet stand still on the ground, for man and beast | `python gait.py hero.glb out.glb` |
| `fight.py` `people.py` `beasts.py` | the poses of blows, of daily life, of seven beasts: change a number, run, look | `python fight.py hero.glb out.glb only=cut` |
| **`look.py`** | **pictures of anything:** from six sides, a movement in moments, a folder of things | `python look.py time hero.glb cut out.png hold=R:sword.glb` |
| **`tread.py`** | which foot a beast sets after which, the speed and the stride of its gaits, how long a paw stands; mends it in the file, lays a run out so that no foot dips, and makes a gallop of a run | `python tread.py wolf.glb`, `python tread.py wolf.glb out.glb mend [gallop]` |
| `cat.py` with `quad.py` | **start here for a beast:** bones, coat and all movements of the cat in one script, on a rig for any four-legged one | `blender -b --factory-startup -P cat.py -- cat cat.glb` |
| `measure.py` | what the eye misses: feet that slide or sink, the speed a gait is made for, a loop that jumps | `python measure.py hero.glb` |
| `lighten.py` | a lighter copy: triangles, meshes, movements left out | `blender -b --factory-startup -P lighten.py -- in.glb out.glb tris=9000` |
| `index.py` | writes `library/models/index.json` and its picture sheets | `python index.py`, `only=arms` for one sheet |
| `to_shape.gd` | a thing of the library as a shape of the Godot starter (`game/shapes/`) | its first lines |
| `portrait/make.py` | drawn portraits (480 by 576) of the very figures in the game | `python portrait/make.py portrait/example.json out/` |

## The way of working

1. **Look for it in `library/models/` first**, and for the script nearest to what you need.
2. Write the smallest version, run it, `look.py` at once: turn it, look at full size. A shape takes 3 to 60 seconds, so look after every change.
3. Compare with a picture of the real thing, not with your memory of it.
4. Movements: write the three or four poses that matter, `look.py time ... n=8 views=side,front`, mend, then `measure.py`.
5. Into the game: Godot wants `--headless --import` once after a `.glb` has changed.

## Traps

- Blender: z up, he faces -y, his left is +x. The file and Godot: y up, he faces +z. `glb.py` turns it; `moves.py` works in the file's way.
- A clip that goes round has `seconds x 30` poses and **no closing one**; the engine must be told that it loops.
- `lighten.py` melts walls of small flat stones and striped cloth into mud: leave those alone (`name:0`) or make their far shape on purpose. Eyes are left whole by themselves.
- Run Blender with `--factory-startup`, or Robin's own add-ons change what comes out.
- The bones are named as Mixamo's (`mixamorig:Hips` ...), so that any clip of that kind fits.
