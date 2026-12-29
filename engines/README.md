# Which engine

**The answer in one line:** a small or phone game goes in the browser (Phaser for 2D, three.js for 3D); a big, rich 3D game for the computer goes in Godot 4.8; a wide painted 2.5D world for a desk goes on a plain canvas.
Engines outside these four are not used (why: below). When the game could go two ways, pick the one that is played soonest: a concept in the browser may still become a Godot game (Skargard did just that).

## One recommendation for each case

| The game | Engine | Starter | Where it plays | First link to play |
| --- | --- | --- | --- | --- |
| **A concept: is it fun?** in 3D | three.js | `starters/web-3d` | computer and phone | minutes: open the page |
| A concept in 2D: catch, a board, walk round, jump, drive | plain canvas | `starters/small-2d` | phone and computer | minutes: no install |
| **A big 3D world, many figures, rich light, hours of play** (survival, an old-school online-style role-playing game played alone, raids) | **Godot 4.8** | `starters/godot-3d` | computer | minutes on this computer; away from home by streaming or a zip |
| A 3D game for the phone, or for phone and computer with one link | three.js | `starters/web-3d`; a car: `starters/driving-3d` | both | the same day, online |
| 2D for one thumb: board, cards, puzzle, arcade, idle | Phaser | `starters/phone-pwa` | phone first | the same day, online |
| A wide painted 2D or 2.5D world with keyboard and mouse | plain canvas | `starters/browser-2.5d` | computer | minutes: a double click |
| A 2D game that must be a program | Godot's 2D (not tried by us) | none; the shape of `starters/godot-3d` without its world | computer | a zip |
| Seen from the side: platforms, fighting | plain canvas | `starters/side-scroller` | either | minutes: no install |

## The four questions that decide it

1. **Where is it played?** A phone, or "both", means the browser: one link, nothing to install, the same build for both. Only a heavy 3D game for a desk is worth leaving it for. Godot can export to the phone and the browser, but there it draws with its simplest renderer
   and starts with some 40 MB of engine: do that when the game already exists in Godot (`engines/godot.md`, "Exporting").
2. **How full is the picture?** The browser carried 1.7 million triangles in flat colours on a phone (MrDriver). Woods with grass, soft shadows, storms and a town of two hundred people at 3440 by 1440, 70 to 144 pictures a second, are Godot's (Skargard).
3. **How large is it?** Up to some 100 MB a page works. Skargard is 700 MB of models, sounds and land: that is a program, played from afar by streaming (`platforms/online.md`).
4. **How is it reached away from home?** A link: the browser. If playing at work or on the train matters from the first day, that alone may decide it.

## What each costs in work

| | Godot 4.8 | three.js | Phaser 4 | plain canvas |
| --- | --- | --- | --- | --- |
| To install | one program, 70 MB, no installer | Node, then `npm install` | the same | nothing |
| Language | GDScript, about 30 times slower than the browser's JavaScript (Skargard) | JavaScript | TypeScript | JavaScript |
| Ready-made | physics, animation, light, shadows, sound in space | drawing only: the rest is ours or a small package | sprites, input, tweens, sound | nothing |
| Rules tested without a screen | in Godot itself, `--headless` | in Node | in Node | in Node |
| Looked at by the AI | a script takes pictures (`src/shot.gd`) | the browser pane, or a browser nobody sees | the pane | the pane |
| Phone | as an app or a simple web export (not tried) | yes | yes, its home | shown, not made for touch |
| The page | `engines/godot.md`, `engines/godot-traps.md` | `engines/three.md` | `engines/phaser.md` | `engines/canvas.md` |

## Unity and Unreal

Not used, and not tried by us; the reasons are mine. They are made to be worked in through their own editor by a person with a mouse: scenes and materials are the editor's files, which a chat cannot safely write by hand, and each try waits for the editor. They are large to install and need an account
and a licence only the owner can accept. Godot does the work from a folder of text files, one program of 160 MB and one command. Choose them only when Robin asks by name, or for a console, where any engine needs the maker's own contract first.

## Why Godot, in Robin's words

The survival game stood as a finished browser 3D version. A small piece of it was built in Godot beside it, both were looked at from the same eye, and he chose: "Lets continue with Godot" (Robin, 2026-12-28). It gave a real program, steadier pictures, shadows and physics ready-made, and room to grow.
It cost slower script, a new list of traps, and no link to send. **Do the same when in doubt: one small piece in both, then choose.**

## Changing engine later

The rules, numbers and words move; the drawing does not. Keep them apart from the first day: numbers in `data/*.json`, rules in files that know nothing of the screen, one place that reads the keys. Skargard moved this way: data, models (GLB), movements and sounds came over by an export script, one module of the old game became one
script of the new, and the old version stayed as the measure for look and feel until the new one had passed it.
