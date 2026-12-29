# The browser starter: a painted world seen from above, 2D or 2.5D, for the computer

Copied into a new game when the questionnaire says "a computer browser" and "from above". Canvas 2D, plain JavaScript, no bundler, nothing
to install. **A double click on `index.html` plays it.** An island with woods, a pond, paths, a camp and a shore; a man who runs, strikes,
guards, rolls and fells trees; boars, wolves, deer and men; a day that turns; a map; a goal; a save. Everything on it is there to be
changed or cut away. The reasons behind it: `C:/dev/Baldr/lessons/` (`speed.md`, `world-and-levels.md`, `testing.md`),
`C:/dev/Baldr/engines/canvas.md` and `C:/dev/Baldr/platforms/computer.md`.

Nobody has played it with the hands or heard its sound yet: every number below is measured by script, and the feel is Robin's to judge.

## Run, test, look

```
npm start                     lays data/game.json over the game and opens index.html from disk
npm test                      the idea, three checks of the scripts, tests/*.js; a line marked !! fails the run
npm run look -- --scene evening --size 3440x1440 --shot C:/dir/a.jpg      a picture, by a browser nobody sees
npm run look -- --keys KeyD,ShiftLeft --seconds 4                         keys held for real seconds: the frame times
npm run smoke                 opens every test scene and presses every chip on its board, under two minutes; -- wolves,snow for some
npm run prof -- --scene many  every function timed in the running game
node -r ./tools/seedrand.js tests/play.js                                 Math.random from a seed (RSEED=5), to play a rare fault again
```

`look`, `smoke`, `prof` and `cut` drive the Edge or Chrome that is on the computer (`tools/browser.js`, port 5201, another with `--port`), without
sound or window, and say at the end how many browsers they left running: 0. Node 22 or newer.
In the page's address: `?mute=1` no sound (always when an AI runs it: Robin hears it), `?scene=wolves` a test scene, `?drive=1` nothing moves
until `Loop.step(n)`.

**Keys:** WASD or arrows go, Shift runs, Space rolls, the left button or J strikes, the right button or K guards, E uses what is near,
M the map, Escape the menu, H the test board (while `admin` is true in `release.js`).

## It begins from an idea

`data/game.json` says what the game is, in the form of `C:/dev/Baldr/concepts/examples/README.md`. **After a change: `npm start` or
`npm run idea`**, which writes it into `data/game.js`, because a page opened from disk may not read a `.json`. What this starter does not know it
names once in the console, and the game goes on.

| Part | What it knows |
| --- | --- |
| top | `name`, `line` (the title's two lines), `view` only `above` |
| `world` | `kind` meadow, autumn, forest, dark_forest, snow, desert, flat; `seed`; `hour`; `day_minutes` (0: the sun stands still); `weather` clear or snow |
| `look` | `light`: the sun's own colour, on what the sun reaches; `mist`: the drifts on the ground at dawn and dusk; `ground`: the grass's colour. None is ever laid over the picture |
| `hero` | `name`, `hp`, `run` (metres a second), `tint` of his tunic, `shield`, `weapon` sword, axe, spear, staff, fists |
| `can` | strike, guard, dodge; he always runs and gathers |
| `foes` | rows: `body` boar, wolf, man, deer (shy); `name`, `hp`, `blow`, `run`, `size`, `tint`, `count`, `again`, `after` (seconds); `at` near, round, far, a place (start, camp, far, shore, pond) or `[x, y]` in metres |
| `goal` | `kind` fell or gather (`what`, `count`), reach (`at`), last (`seconds`); `seconds` as a limit; `say`, `won`, `lost` |
| `sound` | `music`: calm lies here, journey and danger are fetched from Baldr's library if it is on the computer; `place`: meadow, desert, wind |

Not known: `sky`, `leaf`, `wind`, the bow, jumping, sneaking, skills, `kit`, `wear`.

## The files

A `src` file is one module and one global, loads in Node, and says at its top how it is called.

| File | What |
| --- | --- |
| `src/rules.js` | every number the game plays by; balancing is editing it |
| `src/idea.js` | lays the idea over the rules |
| `src/loop.js` | 120 steps a second always, whatever the screen does; pictures drawn between two steps; the short stop at a blow |
| `src/input.js` | named actions over keys and mouse |
| `src/scene.js` | the eye (a little behind, looking ahead of him) and everything standing sorted by depth |
| `src/squares.js` | what is near: asks the squares about him, not every thing in the world |
| `src/sheets.js` | figures from sprite sheets: layers, colours, frames by time, by ground covered or by the blow; lets go what is not drawn |
| `src/world.js` | the island from a seed: height, woods, paths, places, things; the kinds of land; collision |
| `src/ground.js` | paints the ground in pieces, a little a frame: kinds meet along ragged curves, sand, water, foam |
| `src/props.js` | trees, stones, plants, the camp: swaying, shivering, falling, thin when he stands behind them |
| `src/sun.js` | the hours. Light and no filter (Robin, 2026-10-12): open ground takes the sun's gold, what stands is gold on the sun's side and cool on the other, shadows are the sky's blue, night comes over all with holes where fires burn. A row of `KEYS` an hour; every colour is a factor, so darks stay dark |
| `src/life.js` | chips, blood, dust, smoke, butterflies, fireflies, leaves, snow, drifts of mist |
| `src/hero.js`, `src/foes.js` | him; them: they roam, notice, warn, strike and rest, two at a time at most |
| `src/goal.js` | the one goal |
| `src/hud.js`, `src/map.js`, `src/admin.js` | words, bars and boards of chips; the map; the menu and the test board |
| `src/scenes.js` | the test scenes and what the test board can do |
| `src/sfx.js`, `src/save.js`, `src/log.js` | sound with several takes; the save with a version; errors, slow frames |
| `src/game.js` | where they meet; `Game.debug()` for tests |
| `assets/` | about 14 MB; `assets/CREDITS.md` says where each comes from |
| `tools/`, `tests/` | above; `tests/faults.js` keeps six old faults away (its top names them) |

**To cut a part away:** take its `<script>` line out of `index.html` and what names it out of `game.js`; `npm test` tells what still asks for it.

## Growing it

- **A test scene:** one line in `LIST` in `src/scenes.js`. It runs the real game with other things in it, and the smoke test finds it by itself.
- **A foe:** a row in `RULES.foes`, a sheet with the same clips (idle, walk, run, windup, attack, hit, death), a line in `index.html`.
- **A kind of land:** a row in `KINDS` in `src/world.js`: its colours, trees, plants, what is in the air. A thing to take: a row in `KIND` there and a
  picture in `assets/things/`.
- **A figure from the Art Director:** `node tools/cut.js <dir>` if its sheets are whole frames, then `node tools/pack.js sheet <dir>`, which prints
  the line for `index.html`. The form of the JSON is at the top of `src/sheets.js`. Look at every clip for limbs cut by the frame's edge.
- **Sounds:** `node tools/pack.js sounds C:/dev/Baldr/library/sounds/world/fight --set fight --take 3`, a line in `index.html`, `Sfx.load`, `Sfx.play('hit')`.
- **Putting it online:** `C:/dev/Baldr/platforms/online.md`. `C:/dev/Baldr/tools/publish.mjs` does it, and writes what GitHub needs at the root of the game's repository.
- **A change to what is saved:** raise `RULES.save.version` and add a step in `Save.setup` in `src/game.js`. A change to how the island is laid
  out: raise the number in `layoutKey` in `src/world.js`, or old saves put felled trees in the wrong places.
- **Every page opened from disk shares one storage**, so a save carries the game's name.

## Rules the files follow

- Numbers in `rules.js`, not in the code. Everything drawn can be drawn between two steps: keep the last place (`Scene.before`), draw at `Scene.between`.
- No shake of the picture, ever; the eye never moves by itself (Robin). A blow is felt by a short stop, a flash, a push and its sound.
- Never read pixels of a canvas that drew a picture (it throws from disk), never `filter` on the game's canvas in a frame.
- No `//` in the middle of a line, one global a file: `npm run check` tells.

## Measured (Robin's computer, 2026-12-29)

3440 by 1440, in the hidden browser, on a computer shared with others: 4.2 ms the middle picture (240 a second), standing and running through
new land. In ten seconds of running 1 to 3 pictures took over 12 ms, about as many as an empty page has; the game's first picture takes 0.2 s.
Two things made that so (118 before): pictures are unpacked before they are drawn (`Sheets.picture`), and a piece of ground is made to settle while
it is painted (`settle` in `src/ground.js`). Forty beasts and men at once: 3.6 ms of script a picture. The low sun and the night cost more, for figures are lit one by one: 200 pictures a second with forty at 18.5, 168 at 21. Figures unpacked: 151 MB if every clip is out.

## What was left out, and where it is

All in `C:/dev/SG/Game Developer/` (the 2D Survival game; read only), each with its rules in `docs/state/`.

- **Many men, two sides, a shield wall:** `src/nav.js` (the way round things), `MEN` in `src/combat.js`, `tests/battle.js`.
  Fetch it when more than a handful fight, or when foes must find their way round houses; here they go straight and slide along what they meet.
- **Villages from a seed:** `src/village.js`, `tests/settlement.js`, `docs/settlements-plan.md`: houses, plots, roads, people with a day of their own.
  Fetch it when the world needs somewhere to go; it is 1700 lines, so take one house and one path first.
- **The paper doll:** `heroLook` and `handLayers` in `templates/game.html`, `tools/kitpack.js`, `docs/state/art.md`: every garment and weapon a layer.
  Fetch it when what he wears must be seen; here he has one dress, a helm, a shield and four weapons.
- **Cut-scenes as data:** `src/cutscene.js`, `src/cutscene_editor.js`, `scenes/`: who goes where and says what, on a line of time.
  Fetch it when the story needs a moment that is not play.
- **Seasons that turn, weather, building, a bow:** `src/seasons.js`, `src/weather.js`, `src/build.js`, `tests/bow.js`.
  Here a season is only a kind of land chosen at the start, and snow is the only weather.
