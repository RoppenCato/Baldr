# On a computer: keyboard, mouse, a wide screen

For a world one sits down to for hours. Godot (`engines/godot.md`) for heavy 3D, three.js for 3D with a link, a plain canvas for a painted 2.5D world.

## His screen is the measure

- **A 34-inch ultrawide, 3440 by 1440, up to 240 pictures a second, a strong card.** Judge at that size: a full-size crop, never a small tile. Also try 1600 by 900 and 1920 by 1080: friends have those.
- **Ultrawide shows the sides.** The lens is set by height (54 degrees, Skargard), so the sides simply show more. Boards keep to the outer thirds and the bottom corners; the middle is free, for he walks about while a board is open (Robin, 2026-12-28).
- **The interface is laid out by the window's height**, with a slider for its size. Letters 16 points high at least at 1080 lines (mine).
- **Pictures a second:** 60 on an ordinary computer, 100 on his. Movement is drawn between the steps of the rules, or it judders at 144 (`lessons/speed.md`).
- **On a weak office computer the same page was laggy** (Robin, 2026-10-29): a light level that needs no strong card, picked by itself, and the card's name in the log.

## Keys that he likes

The handling of Skargard: W A S D run, Shift sprint, Space jump, Q dodge, C sneak, E use, left button strike (held: heavy), right button guard or draw the bow, 1 to 6 in hand, T torch, X weapon away, Tab the bags and his board, B build, M map, L log, Esc menu, N a report by voice.
`starters/godot-3d` and `starters/web-3d` begin from these.

- **Right button held turns the eye with him; the eye never turns by itself** (Robin, 2026-12-28). More: `craft/camera.md`.
- **Keys go by their place, not their letter** (`event.code === 'KeyQ'`, `physical_keycode`): a Swedish, French or German keyboard then has them in the same place.
- **All keys can be changed** in the settings, and the screen names the key as it is set. A gamepad: nice, and needed if the game is streamed to a phone (`platforms/online.md`).
- **Let go of everything when the window loses the keyboard**, or he runs on by himself.
- In a browser: Ctrl+W, Ctrl+S and F-keys belong to the browser; never put Ctrl beside W. Space and the arrows scroll the page: `preventDefault`. The mouse is caught (`requestPointerLock`) only after a click, and Esc gives it back: then the pause menu opens.

## How it is started

| | What he does | Where the save lies |
| --- | --- | --- |
| Godot | double click on `Play.bat` | `%APPDATA%\Godot\app_userdata\<the game>` |
| A plain canvas game | double click on `index.html`, or `npm start` | under `file://` in that browser: another place than the page online |
| three.js, Phaser | the page online, or a `.cmd` file that starts the server and opens the browser (Shooter) | under that address |

- A page from disk may not fetch a file beside it, nor read the points of a picture: sounds and data are packed as scripts, and the built page lies in git if it is to be opened from there (`engines/canvas.md`).
- **Never load his page anew to change a save.** What a chat tries has a save of its own.
- **He hears what a chat runs and cannot silence it**: `?mute=1`, `--audio-driver Dummy`. No window of a test in his way (Robin, 2026-12-28).

## How it is tested

1. The tests and the check of every script, always. A chance test tells its seed and can be played again.
2. A played path by script, a picture after each step that an eye must judge. The browser pane runs no frames while hidden: `dev.step`, or the hidden browser (`engines/three.md`).
3. The logs empty after a whole play; the log of slow frames says what each one was doing.
4. Frame time at his size with the card free (`testing/looking.md`).

## What is given out

- **The game alone**: no admin board, no test scenes, sounds starting low. `tools/publish.mjs` does the first by itself.
- **Trim what the players do not need** (sounds not chosen, sources of pictures): a page of 100 MB is slow to put online and slow to open.
- `RELEASE.json` or the settings name the version and its day; the Survival game's calm version also named the last chapter it let one play.
