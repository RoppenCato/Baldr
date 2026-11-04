# The browser starter: the bones of a 2D or 2.5D game in a computer browser

Copied into a new game as its Game Developer's folder when the questionnaire says "a computer browser". Canvas 2D, plain
JavaScript, no bundler, no framework, nothing to install. It runs from disk and from a local server, has the logs, the save,
the sheet and sound loaders, the Admin board, the checks and a test, and one small loop (walk, a prompt, gather, a number
saved) to copy from. Everything else is the new game's. The reasons are in `lessons/survival-2.5d-browser.md` and
`platforms/browser-desktop.md` in the template.

## Run, test, check

```
npm start          opens index.html from disk (the way Robin plays; his save lives under file://)
npm test           the parse check, the duplicate check, then every tests/*.js (a line marked !! fails the run)
npm run check      the two checks alone; run them after every change to a script
```

The AI tests it in its browser pane from a server: `.claude/launch.json` serves this folder on port 8791; open
`http://localhost:8791/index.html?mute=1&drive=1`. `?mute=1` plays no sound (Robin hears the pane and cannot silence it);
`?drive=1` makes the loop wait for `Loop.step(n)` so a hidden pane still moves. Then `Input.key('KeyW', true); Loop.step(60);
Game.debug().hero` and a picture with `document.getElementById('game').toDataURL('image/jpeg', 0.8)`.

## The files

| File | What | Loads in Node |
| --- | --- | --- |
| `index.html` | the page: one canvas, the scripts in dependency order | |
| `release.js` | the name, the version, Admin on or off, the save's storage key | yes |
| `src/rules.js` | every number the game plays by; an editor may lay numbers over them from storage | yes |
| `src/log.js` | the error log and the frame log (fps, worst frame, SPIKE lines, the game's state) | yes |
| `src/input.js` | named actions over key codes and the mouse, in plain data | yes |
| `src/loop.js` | the frame: the fixed logical size scaled to the window, a clamped dt, the parts timed, the drive mode | yes |
| `src/sheets.js` | the Art Director's sprite sheets: facings, clips, frames by time or by stride, lazy pictures, the cast shadow | yes |
| `src/scene.js` | the camera and the one y-sorted draw list | yes |
| `src/sfx.js` | recorded sounds with Web Audio: variations, gains, pitch jitter, mute | yes |
| `src/save.js` | the save with a version, migrations, a layout key, Save to a file and Load from a file, autosave | yes |
| `src/world.js` | a seeded world of things, the painted ground, collision, stand-in drawings | yes |
| `src/hero.js` | the hero: walk, sprint, soft acceleration, facing, the odometer, the sheet or a stand-in | yes |
| `src/admin.js` | the Escape board: continue, restart, files, logs, settings, sound, frame skip | yes |
| `src/game.js` | where the bones meet: setup, update, draw, the E prompt, the first gather, `Game.debug()` | no (the page only) |
| `tools/parsecheck.js`, `tools/dupcheck.js` | the two checks: a syntax fault, a name defined twice, a swallowed statement, a global in two files | |
| `tools/pack.js` | a sheet set or a sound set into one script the page loads from file:// | |
| `tests/run.js`, `tests/bones.js` | the runner and the test of the bones | |
| `.claude/launch.json`, `.github/workflows/pages.yml` | the local server for the pane; publishing to GitHub Pages | |

## The rules the files follow

- A `src` file is one module: `var Name = (function () { ... })(); if (typeof module !== 'undefined') module.exports = Name;`.
  It touches no window at load time, so a test can `require` it. A module that needs another uses `need('Name', './file.js')`
  (see `hero.js`), which is `require` in Node and the global in the page.
- A number belongs in `rules.js`. A system reads its numbers from there; a test prints them.
- Comments at the end of a line or in `/* */`, never `//` in the middle of a line (the duplicate check reports it).
- One global per file, and no two files declaring the same one (the duplicate check reports it).
- Anything that reads pixels from a canvas that drew a picture is tried on a `file://` page first (it throws there).
- Never `filter` on the game canvas in a frame, never `getImageData` in the loop, never a pattern from an image.
- A change to what `snapshot()` saves bumps `RULES.save.version` and adds a migration in `game.js`'s `Save.setup`.

## Growing it

- **A new system** is a new `src/` file, a `<script>` line in `index.html` before `game.js`, a paragraph in `docs/state/<system>.md`
  (the studio's docs), and a few lines in a test.
- **The Art Director's hero**: put the drop's folder (its JSON and sheets) somewhere, `node tools/pack.js sheet <folder>`, add
  the script line it prints, and `Sheets.load('hero')` in `game.js` finds it. The hero draws the sheet when a clip is decoded
  and the stand-in until then. Clips the hero uses: `idle`, `walk` (with a `stride`), `run`.
- **Sounds**: `node tools/pack.js sounds <folder> --set fight --only hit_w,swing_e` (the library's names, see
  `studios/Sound Director/library/INDEX.md` and its fetch script), add the script line, `Sfx.load('assets/sounds/fight.js')`
  in `start()`, and `Sfx.play('hit_w')` where a blow lands.
- **An editor** for a system: a page of its own that loads the same `src/` files, with sliders over the numbers and a
  "Use in the game" button that writes them to `localStorage` under `game.rules` (`Rules.load` lays them over the defaults).
- **A release**: raise the version in `release.js`, commit, push; the workflow publishes with Admin off.
