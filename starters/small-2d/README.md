# {{GAME}}: a small 2D game, five ways to play on one base

For an idea that should be tried within the hour, on a phone held upright and in a wide window alike, by finger, keys, mouse or gamepad. Plain scripts on a canvas: **nothing to install**, Node 20 or newer for the tools.
The idea stands in `data/game.json`, in the form of `concepts/examples/README.md`; everything it leaves out has a value.

| `play` | What one does | Fits | Does not fit |
| --- | --- | --- | --- |
| `side` | runs and jumps, seen from the side; can strike or shoot | small platform games, chases, collecting | long levels with a story, climbing: `side-scroller` |
| `top` | walks round, seen from above; strikes, shoots, dashes, catches | adventure, dungeon, herding, hide and seek | big worlds, bags, quests: `browser-2.5d` |
| `tap` | things fall or rise: tap them, or run under them with a basket | one-thumb games, children, a joke for a friend | anything one wants to explore |
| `grid` | a board, one move at a time: take touching groups, or find pairs | thinking, waiting for the bus | cards, dice, long play: `phone-pwa` |
| `car` | drives on a road made from a seed: a race, laps against the clock, things to pick up | arcade driving seen from above | towns, real streets: `driving-3d` |

## Run it

- `Play.bat`, a double click: lays everything into one page, `play.html`, and opens it. That one file can be sent to a friend.
- `node tools/serve.mjs` (`--port 5211`, `--open`, `--lan` prints the address for a phone on the home network). A change in a file shows on reload.
- Tests: `npm test` (a few seconds: bots play every way through, every screen is drawn, the jump is measured, the page is packed and started).
- Look: `node tools/look.mjs C:/folder` takes first sight, the doing and winning on a phone and a wide window; or your own, each after a line of js: `... title "dev.skip(5)" full "dev.press('go'); dev.s.score = 90"` (what the page offers: head of the file). `tools/shots.mjs`: title and play at three sizes. Both use the Edge or Chrome on the computer, without a window.
- Fingers: `node tools/thumb.mjs --play top --seconds 20` plays in real time with real touches (`--how wild`: anywhere) and counts the frames over 25 ms.
- Address: `?mute=1` silent (always in tests), `?seed=3`, `?level=2`, `?play=top` that way's own example, `?bot=1` the bot plays, `?go=1` past the title. `dev` in the console: `dev.load({...})` tries another idea at once, `dev.skip(10)` ten seconds on.
- `gallery.html?kind=snow&hour=20` shows every figure, hat, weapon, thing, prop and car under its name. **Look there before naming one.**

## The idea's fields

For all: `name`, `line` (shown on the title), `play`, `how` (own words for how to play), `levels` (how many), `hearts`, `rounds`: `one` (after each a board, then "Round 2"; what waits is kept, also until tomorrow: what a phone game wants) or `on` (they run on in one sitting; the usual).

| Part | What |
| --- | --- |
| `world` | `kind`: meadow dark_forest desert snow city workshop dungeon sea space; `seed`; `hour` 0 to 24, evening and night change every colour; `weather`: clear rain snow wind fog; `props`: what stands about |
| `look` | colours over the place's own: `light` `shadow` `ink` `mist` `sky` (one or three) `ground` `earth` `leaf` `trunk` `stone` `accent` (buttons, kerbs, card backs); `dark` 0 to 1 with lights in it; `air`: petals leaves snow dust motes fireflies embers bubbles rain none; `font`: plain serif narrow heavy |
| `hero` | `body` (man robot wolf fox dog cat boar bear sheep deer rat slime ghost bat bird bee crow beetle spider crab), `tint`, `wear` (tunic coat robe armour apron shirt), `hat` (cap hood helm straw crown wizard beanie band horns bunny top), `hatTint` `hair` `skin` `cape` `beard` `scarf` `pack`; `weapon` (sword axe club spear net broom hammer spade torch; staff and wand shoot; none), `hp` in hearts, `run`, `jump`, `force` |
| `goal` | `kind`, `count`, `seconds`, `say` (at the start), `won`, `lost` |
| `sound` | `place`, `music`, `step`: a name in `library/sounds/index.json`, or `none`. Left out: the place's own |

`run`, `size`, `jump`: 1.2 is "a fifth more than usual"; a run of 4.4 is read as metres a second, as in the 3D starters; health over 12 is counted twenty to a heart.

| Way | Its own fields | `goal.kind` |
| --- | --- | --- |
| `side` | `thing` (what lies about), `long` (squares, 78), `foes` [{`body` `name` `tint` `size` `hp` `run` `blow` `mood`: walk charge fly hop, `spiky`, `far`}], or drawn by hand: `levels` [[rows of signs]] (the signs: top of `src/ways/side/levels.js`) | reach gather |
| `top` | `thing`, `field` [wide, high], `walls` (rooms also outdoors), `door` (false: none), `blocks` (as `world.props`), `foes` [{... `count`, `again` (seconds until it is back), `after`, `see` `tell` `rest`, `mood`: fight shoot flee}], or `map` [rows] (signs: top of `src/ways/top/map.js`) | gather fell last reach |
| `tap` | `take`: tap or catch, `fall`: down or up, `things` [{`thing` `tint` `points` `often` `size` `quick` `sway`, `bad`, `hurt`, `heart`}], `pace` {`every` [from, to], `speed` [from, to], `ramp` seconds}, `miss` (a missed one costs a heart) | gather last score |
| `grid` | `board`: groups or pairs, `things` [names], `size` [columns, rows], `moves`, `goal.what` | gather score |
| `car` | `car` {`kind`: car sport van pickup kart truck, `tint` `stripe` `speed` `grip`}, `road`: dirt, `thing` (a short push when taken), `laps`, `long` (1), `rivals` (a number, or [{`kind` `tint` `skill` 0.8 to 1}]), `engine`: electric | race time gather |

`thing` is one of 57 drawn things (gallery). A field nobody knows is named once in the console and passed over.

## A way of your own

None of the five fits (hold and let go, a swing, one figure under a bridge)? Then a sixth, not a bent one:

1. Copy `src/ways/_blank/` to `src/ways/<name>/`: a small game that already plays (a thing swings, press when it is in the ring), 60 lines.
2. `src/ways/index.js`: its import, and its name in `WAYS`, the same as the folder's. `data/game.json`: `"play": "<name>"`.
3. Change `rules.js`, then `bot.js`, then `view.js`; `npm test` tries it with all the others' tests. How many games the bot must win: `NEED` in `tests/rules.test.mjs` (0.6 without a row).

| `way.js` exports | It gets | It gives |
| --- | --- | --- |
| `OWN`, `KNOWN` | | its own idea, whole; the names of fields only it knows |
| `make(idea, seed, level, keep, view)` | the idea made whole; `keep` from the level before, or null | the state `s`: `t`, `over` (null, then `won` or `lost`), `level`, `levels`, `score`, and what it likes |
| `step(s, dt, h)` | a 120th of a second; `h`, the wishes: `x y a b ap bp taps drag` (head of `src/base/hands.js`) | events `[{ e, x, y, sound, pitch, vol, hold }]`: `hold` stops time so long, `e: 'take'` bumps the counter, `e: 'hurt'` reddens the edge |
| `bot()` | | a function `(s, dt)` that gives wishes `h`: it plays the tests and behind the title |
| `scene()` | | `{ fit(view), start(s, L, idea), toGame(p), tick(dt, s, screen), event(e, s), draw(ctx, view, s, k, screen) }`; `L` the colours, `k` how far between the last two steps |
| `hud(ctx, view, s, L, o)` | `o`: `idea hud bump lost t best scene` | draws the counters |
| `hands(idea)`, `how(idea)` | | `{ stick: 'free' / 'sideways' / 'none', buttons: [{ id: 'a', label }] }`; `{ touch, keys }` in words |
| if wanted: `words(idea)`, `LEVEL`, `keep(s)`, `whole(idea)`, `BASE`, `arms(raw)` | | the goal's words when the idea has none; "Round"; what goes on to the next level; the idea mended; the usual run and size |
| `best(s, sum)`, `anyEnd`, `bestLine(best)`, `rows(s, sum)` | | `{ id, is, less }` the record; true: a lost game counts too; the title's line; the last board's rows `[[thing, words]]` |
| `title`, `card`, `banner` | as in `src/look/hud.js` | its own boards instead of those there; title and card give where their buttons lie: `[{ id, x, y, w, h }]` |

## The quickest changes

1. **Its own look**: `world.kind`, `hour`, `look.accent`, then `sky` and `ground`. Without them every concept looks like this starter.
2. **Its own figure**: body, tint, hat, weapon. Its own words in `goal`: they are half the mood.
3. **The feel**: `src/ways/<way>/numbers.js`, one table with what each number does. The run and jump of `side` are FapleGlory's, which Robin liked, twice as large; change one, run `npm test`.
4. **A new thing**: a row in `src/look/things.js`. A new place: a row in `src/look/places.js`. A new prop: `src/look/props.js`. A sound: a row in `src/sounds.js`; a recording of the game's own: the file in `sounds/` and its row in `sounds/index.json` with `"own": true`, or the next run takes it away.
5. **A picture instead of a drawing**: `figure()`, `thing()` and `prop()` are each called in one form everywhere; draw the sheet there.

## How it is built

`src/main.js` is the loop, the screens and the address. A way is a folder with five files: `numbers.js`, `rules.js` (plain state in, events out; no screen, no clock, chance from the seed), `bot.js`, `view.js`, `way.js` (its words and buttons).
The rules step 120 times a second; the picture lies between two steps, so it is smooth at 240 Hz. A press is answered in its own frame, one a little early is kept, a held button lets go when the finger lifts.
A blow stops time for a moment (`hold` in an event), flashes, pushes and sounds. **The picture never shakes.** A sound that answers a press (`press` in `src/sounds.js`) begins where the recording is loud. Everything drawn asks `L` (the look) for its colours, so one `accent` or `hour` changes all of it.
**Paths are made once and kept**: `path(make, key)`, `box()`, `drawn()` in `src/look/ink.js`. Hundreds of `new Path2D` or a `createPattern` in each frame hitch, and the average does not show it.
`tools/lay.mjs` knows the usual forms of import and export and refuses the rest with file and line (`export const A = 1, B = 2;`, `export default`, two files that import each other).

## When it is liked

- `node tools/keep.mjs top` takes the four other ways away for good and says so; run the tests after it (the tests pass with any one way alone; the tool itself is not tried). By hand: the folders in `src/ways/`, and `src/ways/index.js`.
- `node tools/sounds.mjs` copies the recordings the idea needs out of Baldr's library, with `sounds/CREDITS.md`. Without the library the sounds made in code play.
- To put it online: `platforms/online.md`; `site` in `package.json` names what goes out: add a folder of your own there (a test looks); `play.html` alone is enough (about 2 MB, most of it the music).

## How far it stands (2026-12-29)

Played by bots, by a script with real touches, and looked at in pictures; **nobody has held it in a hand or heard it yet**. `side` and `top` have had the most work, then `tap`. `grid` has two games and no merging. `car` is new in its rivals,
handbrake and pick-ups, and its road is always one loop. The figures are drawn in code: good enough to show an idea, not a hero of one's own. Levels made from a seed are sound but plain: a drawn one is better for the game one keeps.
