# Baldr: the plan for building it (a working paper, taken away when Baldr is done)

Robin, 2026-12-29: the 2D game template becomes **Baldr**, "pretty much an AI game engine": one template from which a Claude chat can

1. build any type of game from instructions, 2. throw up quick playable concepts, 3. understand how to make art, light, animation, fighting
and physics good ("This has been trial and error with all my games so there should be a lot of knowledge by now"), 4. make it for pc, phone or
both, 5. put it online to play away from home, 6. have the bug reports by voice made today, 7. split work between agents, 8. test and find bugs,
9. use the best sounds and music ("the new soundbox has been amazing").

**His next game, made with it:** an old-school MMORPG played alone on his own computer, of the kind of Priston Tale and its like, "the same handling of
the character as the 3D survival game pretty much". Nothing of any such game's names, art or sounds is copied: they are references for feel only.

## The folders

| Folder | What | Who |
| --- | --- | --- |
| `README.md GUIDE.md START_HERE.md principles.md questions_startup.md names.md summary_template.md CHANGELOG.md CREDITS.md root/ install/ concepts/ tools/new-game.mjs tools/concept.mjs` | the way in; quick concepts | Angus, GD (the one who puts it together) |
| `starters/godot-3d/` | the new Godot 4.8 starter: `game/src/main.gd hands.gd project.godot`, the hero, his body and movements, the eye, fighting, foes, `game/models/` | **Gordon** |
| `starters/godot-3d/game/src/world/`, `game/shaders/` | land, light, sky, sea, weather, trees, grass | **Neil** |
| `starters/godot-3d/game/src/ui/`, `src/snd.gd save.gd report.gd shot.gd bot.gd aside.gd`, `game/tests/`, `game/sounds/ game/ui/`, `starters/godot-3d/tools/`, `modules/report/` | interface, save, settings, sound player, testing by script, reports by voice | **Stan** |
| `starters/web-3d/` | the new Three.js starter: a figure run about in 3D on a computer and a phone, online | **Glenn** |
| `craft/art.md models.md light.md animation.md look-of-the-world.md effects.md`, `studios/Art Director/`, `library/models/ library/rigs/ library/tools/sculpt/`, `sites/` | how good pictures and movement are made | **Murdoch** |
| `craft/fighting.md movement-and-physics.md camera.md foes.md balance.md interface.md level-design.md building.md story.md`, `genres/` | how good play is made; a page for each kind of game | **Dale** |
| `craft/sound.md music.md`, `studios/Sound Director/`, `library/sounds/ library/sounds.html library/README.md library/tools/*.mjs`, `tools/soundbox*` | sound and music, soundbox | **Russ** |
| `engines/`, `platforms/`, `tools/doctor.mjs tools/publish*`, `starters/README.md` | choosing and setting up an engine; pc, phone, both; online; what a computer needs | **Clint** |
| `communication/`, `testing/`, `lessons/`, `studios/Game Developer/` | agents that share the work, testing and finding bugs, the common mistakes sorted by topic | **Ross** |

Edit only what is yours. Need something in another's files: write it in your report. A file you need that nobody owns: make it in your own folder.

## Rules for everybody

- Work in `C:\dev\Baldr-build` only. **Every other folder is read only**: `C:\dev\SG 3D` (Skargard in 3D, the newest and largest source), `C:\dev\SG`, `Shooter`, `MrDriver`,
  `Drok`, `Zite`, `Zite2`, `FapleGlory`, `C:\dev\soundbox`, `C:\dev\2D game template`. Chats are at work in `Shooter` and maybe others.
- **Do not commit, stash, switch branch or push.** Angus commits each part by its paths.
- **The repo is public.** Nothing private: no email, no home, no family, no reports, saves or recordings of Robin's voice. Mixamo's movements may be used (Robin, 2026-12-29: "It is ok to use the mixamo things that are good"). Everything
  from outside has a licence that lets it lie in a public repo, written in the credits of its folder. When the licence cannot be found, leave the thing out.
- No downloads from the net, no installs, no accounts. Something is missing on this computer: write what, how large and from where in your report.
- Nothing of a game's own story, people or places goes into a starter; its bodies, sounds, shaders and code may.
- **Plain English**, short, for a Claude that has never seen the older games. Say the rule first, then why, then numbers that worked, then which file in Baldr shows it. A lesson names its game in
  brackets ("(Skargard)"). Robin's own words are quoted with the date and marked "(Robin, date)"; a choice of ours says "mine". No long lists of history.
- **What is read costs.** The setup reads little; a page of `craft/` is read when that work begins. A page stays under about 250 lines; sort by use, most useful first. Never say the same thing in two places: point to it.
- Say only what you have seen in the files or tried. What was never checked is marked "not tried".
- Paths in the text are written from Baldr's root (`craft/light.md`). Baldr's place on Robin's computer will be `C:\dev\Baldr`.
- The computer is shared: at most two Godot windows of yours at a time, small (480 by 270) unless you judge a picture; sound off (`--audio-driver Dummy`); every window out of sight (`tools/run.sh` in Skargard shows how).
  A command ends within about 100 seconds. Stop only what you started. Judge a picture at full size, 3440 by 1440 or a full-size crop, and a phone at 412 by 915.
- Robin likes: smooth and snappy handling as in World of Warcraft, blows that are felt, no screen shake ever, the camera never moving by itself, light that is warm and not a filter, whole bodies that move (a back that is never
  stiff), choices shown at once and not stepped through, few words, bright pictures unless the game says otherwise, reward rather than punishment.
- Finish with a report to Angus: what stands, what you tried and what it showed, what is missing, what others must know. Under 400 words.

## The Godot starter: how its parts meet

Godot 4.8 at `C:\dev\SG 3D\engine\` (`Godot_v4.8-stable_win64_console.exe`); `tools/run.sh` looks in `$GODOT`, `engine/`, `C:/dev/Baldr/engine`, `C:/dev/SG 3D/engine`. The shape is Skargard's: one scene, everything else made in code; `Main` calls every part in
turn once a frame; no part has a `_process` of its own; one script one `class_name`; yaw: he looks along (sin, cos); metres, y up. Take Skargard's code by copying and cutting away, not by writing it from memory: the feel lies in its numbers. `docs/state/*.md`
there say how each system stands.

```gdscript
Main   (Gordon)  static var it: Main;  var args: Dictionary   # key=value after -- on the command line
                 var hands: Hands;  var hero: Hero;  func now() -> float
                 _ready: Save.load_settings, World.build(self, args), Hero, Foes, View, Snd, Ui.build(self), then Bot/Shot if args ask
                 step(dt): hands -> hero -> Fight -> Foes -> World.step -> View -> Snd.step -> Ui.step       # paused while Ui.pauses()
Hands  (Gordon)  what the player wants this frame, from keys, mouse, pad or a test: run: Vector2, jump, dodge, strike, guard, use, sprint, sneak ...; a test sets the same fields
Hero   (Gordon)  static var it;  at: Vector3, yaw, hp, hp_max, breath, down;  hurt(n, from: Vector3);  heal(n);  signals struck(foe, n), died, rose
Foes   (Gordon)  static var list;  static func add(kind: String, at: Vector3) -> Foe;  Foe: at, yaw, hp, hp_max, kind, K (its numbers), dead;  hurt(n, from);  kinds in game/data/foes.json
View   (Gordon)  static var cam: Camera3D;  yaw, pitch, far
World  (Neil)    static func build(root: Node3D, args: Dictionary);  step(dt: float, eye: Vector3)
                 height(x, z) -> float;  normal(x, z) -> Vector3;  water(x, z) -> float   # its surface, or -INF
                 push(at: Vector3, r: float) -> Vector3     # out of trees, rocks, houses: where he may stand
                 clear(a: Vector3, b: Vector3) -> float     # how far from a towards b is free, 0 to 1 (the eye, arrows)
                 spot(name: String) -> Vector3              # "start", "camp", ...;  static var clock (0 to 24), day;  kinds of world in game/data/worlds.json
Ui     (Stan)    static func build(main);  step(dt);  open(name), shut();  static var panel: String;  pauses() -> bool
                 say(text);  number(at: Vector3, text: String, kind: String);  bar(name, value, most);  prompt(text)
Snd    (Stan)    static func play(name, loud := 1.0, pitch := 1.0);  at(name, where: Vector3, loud := 1.0);  music(name);  place(name)     # the sounds round one
Save   (Stan)    static func keep(name: String, give: Callable, take: Callable);  write(slot);  read(slot) -> bool;  settings: Dictionary
Report (Stan)    N records what the player says, with a picture, the place and the save;  tools/reports.py writes it out
Bot    (Stan)    the base of a played test:  bot=<name> runs game/tests/<name>.gd;  want(cond, words), secs(t), tap(key), tp(x, z), pic(name)
```

Until a neighbour's part is there, put the smallest stand-in for it in `game/src/standin/` (the same names; whoever owns the part deletes the stand-in when the real one comes). A name in the table is a promise: adding is free, changing is asked of its owner by
SendMessage. After it stands, a kit for role-playing games (levels, skills, loot, shops, fields of beasts) is laid on top, in `game/src/rpg/`: keep the doors open for it (signals, tables in `game/data/*.json`).
