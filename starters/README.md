# The starters

Small working games to copy and grow, never to work in here. Which engine and why: `engines/README.md`; which for an idea tried within the hour: `concepts/README.md`.

| Starter | For | Engine | Plays on | What stands in it | First commands, in its folder |
| --- | --- | --- | --- | --- | --- |
| **`godot-3d/`** | a big, rich 3D game: survival, an old-school role-playing game, raids | Godot 4.8, GDScript | computer | a hero seen from behind with Skargard's handling, beasts and men to fight, sword to bow, land, light, sky, sea and weather, bags and boards, saves, sounds, reports by voice, bots that play | `sh tools/check.sh`, then `Play.bat` |
| **`web-3d/`** | a figure run about in a 3D world, with a link | three.js, Vite, JavaScript | **computer and phone** | a hero, beasts, weapons, several kinds of land as rows of data, keys and thumbs, a save, a bot that plays, reports by voice | `npm install`, `npm test`, `npm run dev` |
| `driving-3d/` | driving in real or made-up towns | three.js, Vite, JavaScript | phone and computer | a car with every felt number in one table, a town as one file from OpenStreetMap, squares of 600 m at three levels, chase eye, stick, pedals, tilt and keys, GPS, a delivery that pays, 31 recorded sounds with made-in-code ones behind them, a radio waiting for songs, a test ground for ramps and handling, 26 test files with the budgets among them. `MAPS.md` gets a town, `EXPAND.md` adds the next thing | `npm install`, `npm test`, `npm run dev` |
| `phone-pwa/` | 2D for the thumb: board, cards, puzzle, arcade, idle | Phaser 4, Vite, TypeScript | phone first, computer | rules as one pure function tested in Node with bots that balance it, a screen that answers taps, five ways to steer with thumbs in a practice yard, the log a player can save, a save that travels by link, installable, and the newest build at every opening (`npm run installed` proves it) | `npm install`, `npm test`, `npm run typecheck`, `npm run dev` |
| `browser-2.5d/` | a wide painted 2D or 2.5D world | plain canvas, plain scripts | computer | a scene sorted by depth with an eye, a loader for the Art Director's sheets, input, rules as data, a save, an admin board (Escape) with logs, sounds with takes | `npm test`, `npm start`; nothing to install |
| **`side-scroller/`** | running, jumping and fighting seen from the side | plain canvas, plain scripts | computer and phone | FapleGlory's handling with the numbers Robin has felt, levels as data with a check that the end can be reached, strips of background, a figure on a rig, a bot | `npm test`; nothing to install |
| **`small-2d/`** | a quick 2D concept | plain canvas, plain scripts | computer and phone | five ways to play on one base: catch, a board, walk round, jump, drive; the idea's file picks one | `npm test`; nothing to install |

Those in bold are new (2026-12-29): each folder's `README.md` says how far it stands and how it is changed.
Stand-ins (figures, one town, words, sounds) are free to use in a game of ours; where each comes from is written in the starter.

## How one is used

1. **By the script, not by hand**: `node C:\dev\Baldr\tools\new-game.mjs ...` for a full game (into `<game>\Game Developer\`), `node C:\dev\Baldr\tools\concept.mjs ...` for a concept. They take the hidden files too, fill in the name, set the port, and leave `node_modules/`, `dist/`, `.godot/` behind.
2. **Everything passes before anything is changed**: the first commands above. A fault now is the computer's or the installation's, not the game's: `node C:\dev\Baldr\tools\doctor.mjs`.
3. **See the whole loop once** at the size that counts: `http://localhost:<port>/?mute=1` at 412 by 915 for a phone; `starters/godot-3d` at 1600 by 900 through `sh tools/run.sh`. In the pane: hidden it runs no frames, so `window.dev.step(...)`.
4. **Search for `{{GAME}}`**: nothing may be left (`tools/publish.mjs` refuses a build with one in it).
5. **Change the idea's light, ground and first sound before the first picture is shown**, or every game looks like the starter.

## What all of them keep to, and a game made from them too

- Rules know nothing of the screen; chance comes from a seed. So a game plays itself in tests.
- Numbers in tables, one row a kind: a new beast, weapon or land is a row.
- One place reads keys and thumbs; the rest sees wishes.
- A save has a version and a step of migration for each.
- The player can say what is wrong, with a picture and the log.
- `?mute=1` or `quiet=1`: a test makes no sound and touches no save of his.

## A new starter

When a game of a kind not in the table is finished enough to be worth beginning from: cut it down to what every such game needs, stand-ins for the rest, a `README.md` (run it, change it, what stands), tests that pass from a fresh copy, a row here, a row in `tools/new-game.mjs`. The steps for giving things back: `GUIDE.md`, "Giving back".
