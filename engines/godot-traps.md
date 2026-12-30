# Godot: traps met, and the way round

All met in Skargard (Godot 4.8, Forward+, Windows, no editor). The rule first, then what happens without it. By topic; read the topic before the work. What goes wrong in a 3D world whatever the engine: `lessons/3d.md`.

## Files, classes, import

- **`.uid` files stop a merge** when Godot has made them on both sides and one side has not committed them: clear those the other branch has already (Zite World).
- **Run `--headless --import` after a new `class_name`, a new `.glsl`, a changed `.glb`.** Without it: "could not find type", or the old model still on the screen.
- **It is also the quickest check of every script.** Starting the game names only the errors of scripts it happens to load.
- **Each git worktree has a `.godot/` of its own**: import there once, or everything is missing.
- **`.gitattributes` with `eol=lf`**, or the import files differ between worktrees for ever.
- **`.gdignore` in a folder keeps Godot out of it**: right for raw sources, screenshots and tests' output (else each picture is imported), wrong for what the game needs in an export.
- **An import script that meets a bone it does not know stops half way** and leaves the model without its clips. Let it say which bone, and go on.
- **A clip that begins late in its file, or whose last frame is its first again**, stutters once a round: cut both when it is brought in.

## GDScript

- **`int()` round every number out of JSON that is a name or an index.** JSON gives only floats: `{4.0: x}` is not `{4: x}`, and index 3.0 faults. Saves written with `var_to_str` keep the kinds.
- **Never build a `static var` out of another script's `static var`.** When two scripts know each other in a ring one of them is still empty, and which one changes when somebody adds a third script. Look it up at first use, or build the table when the game begins.
- **Set every `static var` back in `start()`.** It lives on when a new game or another save begins.
- **A lambda takes a copy of a plain number** and cannot change it outside. What it must change lies in a dictionary or an object.
- **Waiting goes through the game's own clock** (a list of "do this at that time"), not a `Callable` on a timer: one whose object was freed faults a second later, and it runs on while the game is paused.
- **Go through a list backwards, or over a copy, when something in it may be freed.** `queue_free` works at the end of the frame: a freed thing is still found until then; ask `is_instance_valid` and `is_queued_for_deletion`.
- **A thing made in a test exists fully the frame after.** Wait one frame before it is asked anything.
- **Free by hand what was made straight on the `RenderingServer`** (RIDs), when the part leaves the tree.
- **`Engine.time_scale` is never used for a hit's pause.** It slows menus, sound and the eye too. Give the deeds a small step and the eye, the boards and the sparks the real one.

## Keys, mouse, window

- **Let go of every key when the window loses the keyboard** (`NOTIFICATION_APPLICATION_FOCUS_OUT`): `Input` keeps it down, and he runs on by himself.
- **Turn the eye by `event.screen_relative`**, not `relative`: the same at every window size.
- **Lay the interface out by the window's height.** Letters made for 1080 lines are tiny at 1440. Try 1600 by 900 and 3440 by 1440.
- **Ask `Camera3D.is_position_behind` before a mark is placed over a thing**, or what is behind him gets its mark before him.
- **A test's window: opened tiny, without borders, then moved to (-12000, -12000)** in `_init` of the first autoload (`src/aside.gd`). `--position` off the screen is pulled back; with borders Windows limits its height; minimized it is not drawn; `window/size/no_focus=true` keeps it from taking the keyboard while he works (cleared when he plays).

## The eye and the body

- **Move the hero and the eye in the same step, by hand.** An eye that follows a body moved by the physics clock shakes. Physics interpolation off, except for loose things that physics rolls by itself.
- **The eye draws in before walls, trees and ground, and what stands between thins out** in the shader. In a house it comes close. It never turns by itself (Robin, 2026-12-28).
- **Reach is hard to read in 3D**: a blow that would land in 2D misses by a hand. Let him turn and glide the last bit to what he strikes, 2 m at most; shadows under everything.

## Shaders and the picture

- **`abs(PROJECTION_MATRIX[1][1])`.** It is negative (the picture is upside down on Vulkan): a least thickness reckoned from it was negative too, and lightning was a wire for a day.
- **Make chance from whole numbers in a shader, not `fract(sin(dot(...)))`.** The same square gives another number seen from its neighbour's side, and cobbles, ice and foam tear along straight lines.
- **Raise `rendering/limits/global_shader_variables/buffer_size`** (Skargard: 1048576). Per-instance uniforms live in that table, 16 an instance; 17,700 instances filled it and things stood black for the rest of the session.
- **A mesh moved by its shader needs a larger `custom_aabb` or `extra_cull_margin`**, or it vanishes when its resting place leaves the picture.
- **Do not build an `ImmediateMesh` anew each frame**: it drew wrong. A blade's sweep is one fixed strip that its shader bends.
- **A material that writes no depth is sorted among the see-through ones**, by `render_priority`. Set it by hand for sky, marks, mist.
- **See-through is dear and sorted badly.** Leaves and grass are cut out (alpha scissor); see-through are only water, rings, mist and marks.
- **Draw every kind of material once at the start** for about four frames, tiny or with a huge margin, then free it. The first of a new kind stopped the game for 60 to 129 ms. Godot's own preparing covers what stands in a scene, not what code makes later.
- **Far and near shapes swap at a distance where they look alike**; do not use Godot's fade, which draws both.
- **Grass and small plants thin out blade by blade**, each at a distance of its own, or he walks with a ring round him.
- **The foot of every tree, stone and plant follows the ground in the shader**, or roots hang in the air on a slope.

## Light and shadow

- **A camera that sees one layer sees only the lamps of that layer.** A second eye on the hero for his page (`cull_mask`) got neither sun nor lamp, and he stood there grey: `light.layers` as well as `light_cull_mask` (Zite World).
- **Turn the sun a little every frame, never in steps**, and keep the light's roll so that the shadow's squares lie still: stepped shadows tick, turned ones crawl.
- **A lamp with a shadow draws all it shines on six times.** A village as one mesh cost 25 ms by its lamps, house by house 8. Split large meshes, and give shadows only to the lamps nearest him.

## Sound

- **Keep a sound in the world at least 4 m from the ear** (`unit_size` and a loudness of our own). At the ear Godot plays it as loud as it is allowed to: 13 to 50 dB too loud.
- **A loop is closed in the file**, its end running into its beginning; else it ticks each round. A filter that is switched on clicks: ease it.
- **Several takes for each blow, pitch and loudness a little different**: one sound repeated is heard as a machine.
- **The microphone** needs `audio/driver/enable_input=true` in the project; `starters/godot-3d` and `modules/report` have it working.

## Saves

- **Write beside, then move over** (`rename_absolute`), and keep the one before. A game that falls over while writing leaves half a save.
- **Tests never touch the player's saves or settings**: another folder when `quiet=1`.

## Tests and measuring

- **A script error in a run is a fault, even when the bot reached its goal**: search the output.
- **"RIDs of type ... were leaked", "ObjectDB instances were leaked" and WASAPI lines at the end are noise.** Leaks are looked for while the game runs, by counting nodes and memory after going in and out many times.
- **Frame time is measured with the card free, old and new in turn.** Another game on the same card halved it, and the change was blamed.
- **More than five Godots at once fill the memory**: a gate that lets a few in at a time (`starters/godot-3d/tools/gate.sh`).
- **Headless has no card**: a thing that asks the card (reading a texture back, the size of a viewport) answers nothing there.

## Read on Godot's own pages

Pipeline compilations: https://docs.godotengine.org/en/4.8/tutorials/performance/pipeline_compilations.html ; 3D performance: https://docs.godotengine.org/en/4.8/tutorials/performance/optimizing_3d_performance.html ; exporting for the web: https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html
