# A 2D or 2.5D game in a computer browser (Clive, GD, 2026-11-04)

What the Survival game runs on, how it is run, tested, played and published, and what it costs on a weak machine. The
browser starter in `starters/browser-2.5d/` is this platform's shell, with the bones and nothing else.

## When this platform fits

- The game is played at a desk with a keyboard and a mouse, with a wide view of a world (a top-down or three-quarter camera).
- Robin wants to play from disk the minute it builds, and friends should play from a link with nothing to install.
- A lot of drawing happens every frame (a painted ground, many figures, light and weather); Canvas 2D handles that well at
  a fixed logical size, and the game is one page.
- No store, no touch, no app shell. For a phone see `platforms/phone-pwa.md`.

## The stack

| Part | Choice | Why |
| --- | --- | --- |
| Drawing | Canvas 2D on one canvas, a fixed logical size (the Survival game: 400 by 250 units at 2 or 3 pixels a unit) scaled to the window | one coordinate space for everything; the player's real pixels are recorded (see "Robin's size") |
| Language | plain JavaScript, no TypeScript, no framework, no bundler | nothing to install; a change plays in seconds; the AI reads the whole file |
| Files | `templates/*.html` (pages) and `src/*.js` (shared modules), stitched into `dist/*.html` by a build script; `dist/` committed | pages run from `file://` and from a server; the editors and the game share one copy of the logic |
| Modules | each `src/` file loads two ways: inlined in a page, and `require`d by a Node test; no ES module syntax, no browser globals at load time | the same code runs in the tests and in the game |
| Tests | `tests/*.js` in Node with `@napi-rs/canvas` (the one npm dependency) | headless renders and sheet checks without a browser |
| Pictures | PNG or WebP sprite sheets with a JSON of frames, anchors, facings and clips (the Art Director's drop) | see `studios/Art Director/docs/3d-to-sprites.md` |
| Sound | WAV sets bundled into one script per set (base64) and played with Web Audio; music the same way | a page opened from `file://` cannot fetch a file beside it, a script loads fine |
| Saves | `localStorage` under the page's origin, plus Save to a file / Load from a file | Robin's save lives under `file://`; a save from the pane is not his |
| Publishing | GitHub Pages from a workflow: `/dev/` on every push to main, `/alpha/` from the alpha branch | two versions online, nothing to host |

Keep the game page's script in a few long files rather than many short ones only if the parse and duplicate checks run
after every build (`lessons/survival-2.5d-browser.md`, lesson 12). The starter splits the bones into short files.

## How it is run

- `npm start`: build, then open `dist/index.html` from disk in the default browser. This is how Robin plays.
- A local server for the AI's browser pane: `.claude/launch.json` serves the repo root on a port (`python3 -m http.server`),
  so a page at `http://localhost:<port>/dist/<page>.html` reaches `assets/`. Open every page with `?mute=1` in the pane.
- The pane stops animating when hidden: a drive script (`tools/visual/drive.js` in the Survival game; the starter has its
  own) takes over `requestAnimationFrame` so the AI can step frames, press keys and take a picture of the canvas.
- A debug hook (`Game.debug()` in the starter) is the console's way in: the hero, the world, the error log, placing things.
  Everything the AI tests goes through it, not through private variables.

## How it is tested

1. `npm run build`, then `node tools/parsecheck.js` and `node tools/dupcheck.js`, always.
2. `npm test`: every script in `tests/`, printing labelled values; a `!!` line is a fault; a random test replays from a seed.
3. A scripted playthrough in the pane: the drive script plus a play script that does one step of the player's path a call,
   with a picture after each step the eye should judge.
4. The in-game logs: the error log must be empty after a full play; the frame log says what a slow second was doing.
5. Anything that reads pixels is tried on a `file://` page before it is called done (the canvas is tainted there).

## How Robin plays, and his size

- From disk, `file://`, the page `npm start` opens; his save is under that origin. Never reload his page to swap a save.
- A 34-inch ultrawide; the game at 1200 by 750 pixels at 3 pixels a unit. Light, painted ground and line weight are judged
  at that size: resize the pane's window, reload, capture the canvas, look at a crop at full size.
- He hears the pane and cannot silence it: `?mute=1` on every page the AI opens.
- He plays with the Admin board open at the end: the error log and the frame log downloaded to the project folder.

## How it is published

- A GitHub Actions workflow on push to `main` and `alpha` lays out a site: `/dev/` from main's release build with main's
  assets, `/alpha/` from the alpha branch with its own assets, a start page with both. The alpha branch moves only when a
  chapter's checklist is all checked by Robin.
- The release build is the game alone: no Admin, no sandbox, no test scenes, sounds starting low. A `RELEASE.json` names the
  version and the last chapter it allows.
- Trim what the site does not need (unpicked sound candidates, editors' assets): a 100 MB site is slow to publish and to open.

## What it costs on a weak machine

Measured on the Survival game, 2026-10-21 to 2026-10-28, in the pane at 1200 by 750:

- The game's own work is about 4 ms a frame; the rest of a 16 ms frame is the browser drawing on the graphics card, which the
  pane shares with everything else on the computer (56 to 60 fps one moment, 44 another, with nearly nothing drawn).
- Things that cost whole frames: a `filter` on the canvas (a pass of the whole canvas each fill: 40 fps indoors), a pattern
  made from a picture (6 ms a fill), reading the canvas back (software drawing for good), live geometry for grass (a third of
  the frame; bake it), a big autosave (120 ms every ten seconds).
- Decoded sprite sheets are the memory: a hero with eighteen clips in eight facings is 1.5 GB decoded if loaded whole. Lazy
  loading by clip and budgets per model keep it under control; the frame log writes the decoded size each second.
- Robin's work computer found the online game laggy (2026-10-29); the fix list is the one above, and the frame log is how
  to know which item it is.

## Questions this platform adds to the questionnaire

Sent to `questions_startup.md` by message; in short: the logical size and pixels a unit, keyboard-first or mouse-first,
whether friends play from a link (publishing from day one), whether it runs from disk (then the `file://` rules apply),
and whether a wide world needs a camera and y-sorting (2.5D) or a flat screen (pure 2D).
