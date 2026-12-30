# Godot 4.8, worked by script and command line

For `starters/godot-3d` and games of its kind. The editor is never opened. Everything here was done in Skargard or tried for Baldr on 2026-12-29 unless it says "not tried". What goes wrong: `engines/godot-traps.md`; read its topic before a system is built.

## The program

`Godot_v4.8-stable_win64.exe` and its twin `_console.exe`, a zip of 70 MB from https://godotengine.org/download/archive/4.8-stable/. No installer. The player starts the first; **scripts use `_console`**, which writes into the shell and is waited for. They lie in `engine/` beside the game or in Baldr's `engine/`, never in git.
Paths like `tools/run.sh` on this page are the game's own, as in `starters/godot-3d/`. `tools/godot.sh` finds the program in `$GODOT`, `engine/`, `C:/dev/Baldr/engine`, `C:/dev/SG 3D/engine`.

## The shape of a project

```
game/project.godot     settings as text, edited by hand
game/main.tscn         the only scene: one node with main.gd
game/src/*.gd          one script a part, one class_name a script, everything else made in code
game/shaders/          .gdshader, and .gdshaderinc for what they share
game/data/*.json       numbers and lists: balancing is editing these
game/models/ sounds/   .glb, and .ogg or .mp3, with their .import files
game/tests/            bots that play, checks that measure
tools/run.sh check.sh  run out of sight; find every script error
Play.bat               start "" "engine\Godot_v4.8-stable_win64.exe" --path game
```

- **One scene, all else in code.** A scene file written by hand breaks silently; code says what is wrong and merges in git. A mesh, a light, a board of the interface: `X.new()`, set it, `add_child`.
- **`Main` calls every part once a frame, in a fixed order; no part has a `_process` of its own.** Then the order is known, pausing is one line, a test can step time by hand, and a slow part is found by name.
- **Settings that worked** (Skargard; `starters/godot-3d/game/project.godot`): Forward+, Jolt physics, MSAA 4x, shadow map 4096 with soft filter 3, anisotropic 3, physics interpolation off, the microphone on for reports by voice, the table for shader globals at 1048576.
- **In git:** `.import` and `.uid` files yes; `.godot/`, `engine/`, `build/`, `reports/` no. `.gitattributes` with `* text=auto eol=lf` and models and sounds marked binary, or every computer writes the import files anew.

## Running it

| To do | Command (all with `--path game`) |
| --- | --- |
| Play | `Play.bat` |
| Name every script error, learn new classes, bring in new models | `--headless --import` |
| A picture, or a played piece, out of sight | `sh tools/run.sh key=value ...` |
| A tool or a sum in GDScript without the game | `--headless --script res://tools/x.gd` (it `extends SceneTree`, works in `_init`, ends with `quit()`) |
| An even pace, for a film or a strip of pictures | `--fixed-fps 60` |
| Without sound | `--audio-driver Dummy` (`--headless` does it by itself) |
| Another renderer | `--rendering-method mobile` or `gl_compatibility` |
| Stop after so many frames | `--quit-after 300` |

- **Our own arguments stand after `--`** and are read with `OS.get_cmdline_user_args()`: `-- bot=play0 out=C:/x`. An unknown argument before `--` is passed over in silence: a slip of the pen looks like a game that ignores you.
- **After a new `class_name`, a new `.glsl` or a changed `.glb`: `--headless --import` once.** Starting the game does not do it: the class is "not found", or the old model is shown.
- **Headless draws nothing.** Rules, sums, saves, the search for errors: headless. What is looked at, shaders and frame time: a real window moved out of the picture (`tools/run.sh`, `src/aside.gd`), never minimized, for a minimized one is not drawn.
- **Paths of an output are read from the project folder**, not from where you stand. Give whole ones.
- **A script error does not stop the game, and the exit code is still 0.** Tests search the output for `SCRIPT ERROR` and count it as a fault (`tools/check.sh`, `tools/publish.mjs`).
- **Two or three Godots at once are enough on a computer somebody is using**: each takes memory and the card (`tools/gate.sh` lets the rest wait).

## GDScript that stays fast

It is some thirty times slower than the browser's JavaScript (measured, Skargard). The game's own code there takes 2 to 3 ms a frame, 8 to 9 in the largest raid. How:

- **Never go through all things each frame.** A grid of 4 or 5 m squares in a dictionary answers "what is near"; then 48,000 things cost nothing.
- **The picture's work belongs in shaders:** wind, grass bending, falling leaves, water, snow, things thinning out near the eye. The game gives them one time and a few globals.
- **Many of one kind are one `MultiMeshInstance3D`** by square of the ground; the near ones are nodes, made a few a frame.
- **Types on everything** (`var x: float`, `Array[Foe]`, `PackedVector3Array`): faster, and errors are found at import.
- **Long making goes to a thread** (`WorkerThreadPool.add_task`): meshes as arrays, fields, noise. Touch no node and no shared cache there; put the finished thing in on the main thread. Files: `ResourceLoader.load_threaded_request`.
- **Far off thinks seldom:** every fourth frame, or not at all behind the eye.
- **Measure by part**: what each part of the game costs, what each part of the picture costs the card (`src/shot.gd`, `testing/looking.md`). More rules: `lessons/speed.md`.

## The picture

- **Forward+ on a computer.** Volumetric fog, SSIL, screen-space reflections, TAA, FSR 2 and contact shadows (new in 4.8) work only there. **Mobile** for a phone app: 8 lights a mesh, no fog volumes, no SSAO. **Compatibility** for the web and old phones: 8 lights a mesh, SSAO and glow yes, compute shaders no. Look at every shader again after a change of renderer.
- **Our own light in the shader** (`render_mode unshaded`; sun, sky and lamps reckoned by us) gave Skargard its painted look and cost little; ordinary materials are quicker to begin with. When which: `craft/light.md`.
- **Draw every material once at the start**, tiny, for four frames: the first drawing of a new kind otherwise stops the game for 60 to 130 ms.
- **Keep pace by drawing coarser, not by turning things off** (Skargard's `pace.gd`): when the middle frame of 45 is over 13.5 ms, the 3D picture goes to 87, 77 and 67% with FSR 1, a step at a time, and a step that saves under 4.5% is taken back. The interface is always drawn at full size.

What it reached on an RTX 5070 Ti at 3440 by 1440 (Skargard, 2026-12): villages 100 to 123 pictures a second, the thickest woods 70 to 85, a great city 97 to 144, a raid with twelve fellows 76 to 83. The card's time went to the one or two spruces within 6 m of the eye (1.8 ms), shadows (2 to 2.6), smoothing (1.9) and grass (2).

## Models, movement, sound

- **Models come as `.glb` out of Blender, by script** (`craft/models.md`). One skeleton for all people, so every movement fits everybody; several clips in one file, cut and named by an import script (`starters/godot-3d/game/models/import.gd`).
- **Clips first, then our own turning of bones on top**, each frame: back, head, the hand on the weapon (`craft/animation.md`, `starters/godot-3d/game/src/body/`).
- **The hero is moved by hand in `Main`'s step, not by a physics body** (Skargard): snappier, no shaking eye, the same on every screen. Walls and ground are asked of our own shapes.
- **Sound in the world: `AudioStreamPlayer3D`**, at least 4 m from the ear, its loudness set by one number of our own (`craft/sound.md`).

## Exporting

`node C:\dev\Baldr\tools\publish.mjs --to zip --folder "<the game>"` says what it would do; `--build` does it here and starts the result once to see that nothing is missing. The kinds:

| What | Needs | Tried |
| --- | --- | --- |
| **A zip to unpack and start** (`--as engine`): Godot's own program renamed `The-Game.exe`, which finds `The-Game.pck` beside it by the name | nothing but Godot; adds 70 MB to the zip | yes: `starters/godot-3d` became 114 MB and started from an empty folder; Zite World with 1,000 models 435 MB in 40 s |
| A Windows program with its own picture (`--as windows`) | the export templates, 1.4 GB | not tried |
| A page (`--as web`), or exported by GitHub's computer, which fetches the templates itself (`--to github`) | the templates, or nothing | not tried |
| An Android app (`--as android`) | the templates, JDK 17, the Android SDK (`node tools/doctor.mjs`) | not tried |

- **Presets are text**: `export_presets.cfg`, laid in from `tools/publish/` when the game has none. It may be in git; `.godot/export_credentials.cfg`, which holds passwords, never. An empty `[preset.0.options]` gives errors: keep a line in it.
- **What gets into the pack:** scenes, scripts, and imported models, pictures and sounds by themselves; **`.json`, `.txt`, `.csv` and `.bin` only when `include_filter` names them.** Files whose names begin with a dot never.
- **A folder with a `.gdignore` is never packed.** Skargard keeps its sounds so and reads them with `FileAccess`: they would be silent in an export. Let Godot import the sounds, as the starter does; or lay the folder beside the program (`--with game/sounds`) and look there when `res://` has it not (`OS.get_executable_path().get_base_dir()`).
- `OS.has_feature("template")` is false in the zip with Godot's own program: ask whether a file is there, not what kind of export it is.
- Windows warns of an unknown maker at the first start on another computer: "More info", "Run anyway".

**In the browser** the page draws with **Compatibility** only, whatever the project says. No C#. It must begin with a click, or sound, full screen and catching the mouse are refused. Saves (`user://`) lie in the browser's own store. A tab in the background stands still. Sounds have no reverb or Doppler. The engine is some 40 MB, about 10 packed (Godot's and others' pages; not tried): **too large for Cloudflare
Pages (25 MB a file); GitHub Pages or itch.io take it.** Good for a small game already in Godot. One of 700 MB is streamed instead (`platforms/online.md`).

**On a phone**: `platforms/phone.md`, "A Godot game".

## A new system, step by step

1. Read the traps of its topic. 2. One script, one `class_name`, `start()`, `step(dt)`, its numbers in `data/`. 3. `--headless --import`: no error. 4. A way to try it alone from the command line, a picture, a count. 5. Its cost, with the card free. 6. The whole test.
