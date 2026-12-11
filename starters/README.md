# The starters

A starter is a small working game to copy into a new game's `Game Developer/` folder and grow. Each runs first time,
has its tests, and reads clearly. One per kind of game:

- `phone-pwa/`: a 2D game played in a phone's browser, installable as a PWA. The rules as a pure function tested
  headless in Node; a Phaser 4 client in TypeScript built with Vite; the frame log and error log a player can download;
  a save with a version. The shape Robin's game Zite uses. Its own `README.md` says the rest.
- `driving-3d/`: a driving game in towns from map data, low-poly 3D, on a phone and a computer; cut from Robin's game
  MrDriver by Arthur, GD (2026-12-06). Three.js and Vite, plain JavaScript. The car as a pure function with every felt
  number in one table; a town as one file made by `npm run town <id>` from OpenStreetMap, or made up, and read
  through one checked door; the picture built in 600 m squares round the car at three levels of detail; a chase
  camera; the stick, the pedals, tilt, and W, A, S, D with gears; a GPS line and a turn sign; one job (a delivery
  paid by the metre); a save with a version; every sound made in code; 21 test files with the budgets among them;
  a headless-browser check of the real loop. Three stand-in cars and one made-up town, nothing of MrDriver's own.
  `README.md` runs it, `MAPS.md` gets a town, `EXPAND.md` says how each next thing is added (traffic, people, more
  cars, boats, shops, music) and where MrDriver has it working.
- `browser-2.5d/`: a 2D or 2.5D game in a computer browser, by Clive, GD from the Survival game. Canvas 2D, plain
  scripts, no bundler, nothing to install: a fixed logical canvas scaled to the window, a y-sorted scene with a camera, a
  sheet loader for the Art Director's json (facings, clips, fps, anchor), an input map, rules as plain data, a save with
  a layout key and once-migrations, the error log and frame log with an Admin board (Escape), a sound player with
  variations and gains, tests in Node that share the same files, the parse and duplicate-name checks, a serve config
  (port 8791; 8787 is refused on Robin's PC) and a GitHub Pages workflow. `?drive=1` makes the loop wait for
  `Loop.step(n)`, so the browser pane can drive it while hidden. Its own `README.md` says the rest.

## How a setup AI uses one

1. Copy the starter's folder whole, hidden files included (`.claude/`, `.gitignore`, `.github/`), into
   `<game>\Game Developer\` (`tools\new-game.mjs` does this). There is no `node_modules/` and no `dist/` to carry;
   the phone starter's `package-lock.json` comes along so the same versions install.
2. Phone: `npm install`, then `npm test`, `npm run typecheck`, `npm run build`. Driving: `npm install`, then
   `npm test`, `npm run build`. Browser: `npm test` (the parse and
   duplicate checks and the bones tests; nothing to install). Everything must pass before anything is changed. If
   something fails, the install is wrong, not the game: fix that first.
3. Phone: `npm run dev` and open http://localhost:5173/?mute=1 at phone size (the browser pane, mobile preset, or 412
   by 915). Tap a square. That is the whole loop working: tap → intent → rules → events → screen. Driving: the same
   address with `&town=gridby`; `window.dev.step(120, { cruise: 14, steer: 0 })` drives two seconds (the pane runs no
   frames while hidden), and `npm run headless` runs the real loop. Browser: the launch
   config in `.claude/launch.json` serves the page; open it at Robin's size from `platforms\browser-desktop.md`, walk
   with WASD, press E at the tree, Escape for the Admin board.
4. Replace the placeholders: `{{GAME}}` (three places, named in the starter's README), the package name, the save keys.
5. Grow the game from there, keeping the starter's rules: intents not results, every action with an id and a player,
   `rejected` with a reason, a version on the save, the rules never touching the screen or `Math.random`.
