# An idea as a file

One form for both 3D starters (`web-3d`, `godot-3d`): each reads it as `data/game.json` and begins from it. What is left out takes the starter's own value; what a starter does not know it says once in the log and goes on.

| Part | What |
| --- | --- |
| `name`, `line`, `starter`, `view` | the title, the one sentence, which starter, `behind` or `eyes` (`web-3d` also `above`) |
| `world` | `kind` (a row in the starter's worlds: meadow, desert, snow, dark_forest, flat ...), `seed`, `hour` it begins, `day_minutes`, `weather` |
| `look` | colours laid over the world's own: `light`, `sky`, `mist`, `ground`, `leaf` |
| `hero` | `name`, `weapon` (sword, axe, spear, bow, fists, staff), `shield`, `hp`, `run`, `tint`, `wear` |
| `can` | what he can do; a key for what is not here does nothing |
| `world.models` | `web-3d` only: things of `library/models/` set down in the land: `[{file, at: [x, z], turn, size, solid}]`, `solid` a radius or `[wide, deep]`; walls stop him and the eye, nobody goes inside |
| `foes` | rows: `name`, `body` (a figure the starter has), `mood` (`web-3d`: `hunts`, `guards`, `flees`, and `raids` with the goal `guard`; `godot-3d`: `hunts`, `waits`), `see` (from how far), `hp`, `blow`, `run`, `size`, `tint`, `count`, `again` (seconds until it is back), `after` (seconds before it first comes), `at` (`round`, `far`, `[x, z]`, or a place's name; `godot-3d` also `middle`) |
| `goal` | `fell` or `gather` (`what`, `count`), `reach` (`at`), `last` (`seconds`); `web-3d`: `guard` (`what`, `at`, `hp`; `seconds` to hold out or `count` to fell: a thing the foes go for, lost when it falls); a time limit in `seconds`; `say`, `won`, `lost`; `web-3d`: `tint` for what is gathered; `side-scroller`: `then`, what is said when enough is gathered and the way out opens |
| `sound` | `music` and `place`, names in the starter's sounds |

## The 2D starters

The same form; what only they know stands in each one's `README.md`, with every value a field may take.

| Starter | What it adds |
| --- | --- |
| `small-2d` | `play`: `side` `top` `tap` `grid` `car`, and one part of that name (`"tap": {...}`); `levels`, `hearts`, `how`, `rounds` (`"one"`: a board after each round, then the next; `"on"`: they run on) |
| `side-scroller` | `level` or `levels` (a map drawn as rows of text, or `seed` and `length`), `take` (`name`, `body`; `stays`: true and it stands where it was and lights up when touched, as a lamp), `world.weather`, `world.kind` `city` (roofs, alleys, a tower) |
| `browser-2.5d` | the 3D form as it is; `view` is always from above |
| `phone-pwa` | `name`, `line`, `look`, a `gather` goal; the rest is built by hand |
| `driving-3d` | nothing is read: the idea is built from `concept.json` |

A field a starter does not know is named once in its log and passed over: look there first when something is missing.
