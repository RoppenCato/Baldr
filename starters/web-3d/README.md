# {{GAME}}: a figure in a 3D world, on a computer and a phone

A page in Three.js: a hero who runs, leaps, dodges, strikes and guards, foes that fight back, a land grown from a number, day and night, sound. One link plays on a computer
(keys and mouse, or a pad) and a phone (a stick and round buttons). His handling comes from Robin's survival game in 3D. It begins from one file, `data/game.json`: write that, and an idea stands.

**Nobody has felt it in the hand, heard it, or run it on a real phone (2026-12-29).** It was played by a bot, pressed by script and looked at in pictures. Say so until Robin has tried it.

## Run it

| | |
| --- | --- |
| `npm install` | once; three, vite, vitest, vite-plugin-pwa, pngjs. What it warns of (`npm audit`) concerns these tools, not the page: leave it |
| `npm run dev` | prints its address (port in `vite.config.js`), and one for a phone on the same Wi-Fi |
| `npm test` | the rules, the files' sizes, the models, the hidden browser: about 5 seconds |
| `npm run check` | opens the real page in a browser nobody sees, at 3440x1440, 412x915 and 915x412: real presses, errors, slow frames, a whole game, pictures in `shots/`. **Look at them at full size** |
| `npm run bot` | plays it 16 times at four skills, then by two who play only half of it, and tells who wins; `-- --weapons` every weapon against every foe |
| `npm run concept -- idea.json --check` | lays an idea in, says in words what it did not know, draws the icon, lets the bot play it |
| `npm run build`, `npm run installed` | what goes online, and whether the installed game takes a new build and plays without a network |

**It did not begin?** `npm run check` stops at once and names the file that did not come. By hand: `npx vite build` names a wrong import.

In the address: `?mute=1` (no sound, no reports: always when testing beside Robin), `?q=low|medium|high`, `?fps=1`, `?view=behind|eyes|above`, `?hour=21`, `?seed=3`, `?fresh=1` (forget the save), `?bot=1`, `?drive=1`, `?pose=cut1`.

Keys: WASD, Shift sprint, Space jump, Q dodge, C sneak, left mouse strike (held: a great blow), right mouse guard or draw, V the view, Esc the menu, N a report by voice. The mouse is held by the page; Esc lets it go.

## The idea: `data/game.json`

The form is Baldr's, the same for both 3D starters: `concepts/examples/README.md`. What is left out has a value; what is not known is said in the console and the game goes on. What this starter has:

| Part | Values here |
| --- | --- |
| `view` | `behind`, `eyes`, `above` |
| `world.kind` | meadow, forest, dark_forest, snow, desert, isle, flat; other words for them in `ALSO`. `weather`: clear, cloudy, rain, snow |
| `world.models` | houses and other things from files, see "A model" |
| `hero` | `weapon` sword, axe, spear, club, fists, staff, bow; `wear` leather, rags, tunic, mail, dress; `tint`, `hp`, `run`, `shield` |
| `foes[]` | `body` wolf, boar, man, raider, spearman, guard, brute, archer, blob; `mood` hunts (knows where you are), guards (until it sees you), flees, raids (with the goal `guard`: goes for the thing, turns on you for 7 s when struck); `see` metres |
| `goal` | fell, gather, reach, last, guard; `tint` of what is gathered, or of the banner |
| `sound.music` | calm (goes with the hour), day, dusk, night, snow, journey, danger, none |

**To guard something** (a gate, a well, a cart; `src/rules/goal.js`): a thing with a health of its own that the foes come for. Won when the time is out or, with `count`, when so many are felled; lost when it falls, or you do.

    "goal": { "kind": "guard", "what": "the well", "at": [4, 88], "hp": 260, "seconds": 150 }

Without `at` it stands a few steps from where he begins, as a banner on stones: the cloth sinks as it is struck, and the pole falls at the last. A row of `world.models` with the same `at` is guarded instead. It is a hard
goal to set: 2 raiders were too easy and 3 from the start too hard; 2, a third after 40 s and a bowman after 45 were right (`hp` 260, 150 s).

**Tune with the bot, not by guessing:** a careless hand (0) should win about half, a good one (0.9) nearly always. The bot knows only what stands in the picture, what is heard and what the arrow says; one that knew
all that lay round him won with any numbers. **The two who play half the game, one who only strikes and one who never does, should lose:** where one of them wins, there is no choice in the game (`<- half the game is enough`).
The valley here lets the first of them win: it is a first taste, and gentle on purpose (mine).

## Where things are

| Folder | What |
| --- | --- |
| `src/data/` | **the numbers**: worlds, hero, weapons, foes, sounds. Most of a game is changed here |
| `src/rules/` | what is true: land, hero, fight, foes, goal, save, bot. No picture, no page, no clock, no `Math.random`; `test/purity.test.js` holds it so |
| `src/view/` | what is seen: ground, trees, sky, light, figures and their strokes, the eye, sparks |
| `src/ui/` | hands (keys, mouse, pad, glass), the numbers on the screen, the boards |
| `src/main.js` | puts it together: 60 steps a second, a picture between them as often as the screen wants |

The rules say what happened in `G.events`; the picture and the sound read it and change nothing. Metres; y up; he looks along (sin yaw, cos yaw); **+x is his left**.

## Another verb than running and striking?

Someone who turns a lamp, builds, steers or deals cards in 3D: keep the page and its tools, write the rules anew.

| | |
| --- | --- |
| **Keep** | `src/view/` `shade` (one light and one mist over all: `U`, `paint()`), `sky`, `quality`, `figure`, `cast` (`Person`), `strokes`, `body`, `back`, `arms`, `shapes`; `src/snd.js`, `update.js`, `report.js`; `src/ui/style.css`, `icons.js`; all of `tools/`; `test/purity.test.js`, `models.test.js`, `budget.test.js` |
| **Write anew** | `src/rules/` all but `maths.js`; `src/data/`; `src/view/scene.js` and what lies in the land (`ground`, `grass`, `trees`, `props`, `eye`, `fx`); `src/ui/` `hud`, `hands`, `touch`, `boards`; `src/main.js`; `test/rules.test.js`; `own` in `tools/check.mjs`; `play` in `tools/bot.mjs` |
| **Your page gives** | `window.dev = { ready, errors, step(n), told(), frames(), bot(skill) }` and takes `?vol=0`, `?fresh=1`, `?drive=1`: then `npm run check` works. What each is: the top of `tools/page.mjs`. A page without a menu or a Play button says so: `checkPage({ at: { menu: null } })` |

A man of any kind, without the hero's rules: `new Person(files.people, { body: 'rags', arm: 'fists' })`, then each picture `man.tick(dt, { ...REST, at, yaw, vel })`. `REST` (`src/view/cast.js`) has every name he reads; a name left out makes him
stand wrong and tells no fault.

## Add a thing

**A foe.** A row in `src/data/foes.js`: copy the nearest. A man is clothes, a head and a weapon (`figure: { body, head, arm, shield }`); a beast is a file. `bites` are his blows: `wind` is how long he shows it (0.4 s at least), `hit` when in the blow it lands, `rest` how long he then stands open. Then `npm run bot -- --weapons`.

**A weapon.** A row in `src/data/weapons.js`, its shape as a function of the same name in `src/view/arms.js`. A light blow must land within 0.2 s of the press: a test says so.

**A stroke or a stand.** Poses in a row in `src/view/strokes.js`; name it in a weapon's `blows`. Look at it by itself with `?pose=its_name`. Gather, strike with the arm nearly out at `hit`, run on past it.

**A land.** A row in `src/data/worlds.js`: colours, hills, woods, grass, mist. Trees are in `src/view/trees.js`. The start, the road, the pond and the far place are made in `src/rules/land.js`.

**A model.** A `.glb` in `public/models/` and a row in the idea. The ground is made level under it, nothing grows in it, nobody walks through its walls and the eye stays outside:

    "world": { "models": [{ "file": "house_narrow", "at": [-11, 78], "turn": 50, "size": 1, "solid": [6.4, 9.6] }, { "file": "well", "at": [4, 88], "solid": 1.3 }] }

`solid` is [wide, deep] in metres for a house, how far round it for a post, left out for what one walks through. The hero begins at [0, 112]; the road goes north, to smaller z. Sizes are in `library/models/index.json`. Files with
`.1` and `.far` shapes change by themselves. An open door is only to look at: going into a house is not built. The loader (13 kB) is fetched only when an idea has models. A house is 0.5 MB, so three or four kinds, used many times.

**A figure with bones.** `tools/squeeze.mjs` cuts it down from `library/models/` (`npm run squeeze -- its_name`; without a name it makes all of them anew at once; `--to folder` lays them elsewhere to compare): name the parts, the triangles and the movements in `FILES`. A new beast: a row there, and `figure: 'its_name'` in `foes.js`.

**A prop made by code.** A function in `PROPS` (`src/view/props.js`) and an `add('its_name', x, z)` in `land.js`.

**A button.** On glass: a row in the list in `src/ui/touch.js`, a picture in `icons.js`, a place in `style.css`. A key: `KEYS` in `src/ui/hands.js`; the pad is there too. What it does: `I.press.its_name` in `src/rules/hero.js`. Then `npm run check`: a finger must reach it.

**A sound.** A row in `src/data/sounds.json` that points into `library/sounds/`, `npm run sounds` (makes the MP3 and the credits), and a line in `src/snd.js` for the event. Never the same take twice in a row.

## Look at one thing

In the console, or by script with `?drive=1`, where time stands until it is told to go:

    dev.step(60, { z: 1, sprint: true })        a second of sprinting; press: { strike: true } is a press, strike: true is held
    dev.place(0, 40, Math.PI)                   puts him there, looking north
    dev.alone(); dev.foe('Wolf', 3, 0.4, 9)     nobody but a wolf, 3 m off, to his left, that waits 9 seconds
    dev.pose('heavy'); dev.level('low'); dev.told(); dev.frames(); dev.errors

A browser pane that is hidden draws no pictures, so only `npm run check` can tell how smooth it is.

## What it costs a phone

| | |
| --- | --- |
| First visit | 3.7 MB kept on the device; the script is 285 kB packed, the figures 1.4 MB. Music (4 MB) is streamed and not kept |
| Levels | Low, Medium, High; "Auto" begins by guessing from the card and goes down when pictures are late. A phone begins at Medium |
| Measured | only on Robin's computer (RTX 5070 Ti): 230 to 240 pictures a second, 1.7 million triangles at 3440x1440 High, 0.85 million on a phone's screen at Medium. **A real phone: not tried** |

What to take first when it is slow: `src/view/quality.js`, grass, then shadows, then how fine it is drawn. Draw calls are few (about 55); keep them so: many of one thing is one `InstancedMesh`.

## Online

`platforms/online.md` and `tools/publish.mjs` in Baldr say how; `platforms/phone.md` and `platforms/both.md` what a phone asks for; `engines/three.md` the traps. Only this is special here:

- Every address is `./`, so it plays from a folder of any name.
- It can be installed. **An installed game opens as the newest build**, whole or not at all (`src/update.js`, the end of `vite.config.js`; the cure is that of `starters/phone-pwa`). `npm run installed` proves it: run it after touching either.
- The limit for what is kept is 8 MB (`KEPT_MB`); above it the build stops.
- **Reports by voice need https or localhost.** On a phone over the home Wi-Fi the microphone does not open, and the button says so. The reports land in `reports/`, only while the dev server runs; never commit them.
- A phone gives sound only after the first touch: the Play button is that touch.

## Known, and not here

- No people to talk to, bag, levels, shop, or going into houses. For a big RPG in the engine Robin plays most: `starters/godot-3d`.
- The pad is written and was never tried with a real one.
- Leaves draw in when they come between the eye and him; the branch they sat on stays, and close to the eye it looks cut off.
- `can: ["use", "skills"]` is said to be unknown.
- The movement `death` is Mixamo's (`public/models/CREDITS.md`); sounds have theirs in `public/sounds/CREDITS.md`.
- Never here, by Robin's wish: shaking the screen, a flash over the picture, an eye that turns by itself.
