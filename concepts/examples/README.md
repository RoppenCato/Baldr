# An idea as a file

One form for both 3D starters (`web-3d`, `godot-3d`): each reads it as `data/game.json` and begins from it. What is left out takes the starter's own value; what a starter does not know it says once in the log and goes on.

| Part | What |
| --- | --- |
| `name`, `line`, `starter`, `view` | the title, the one sentence, which starter, `behind` or `eyes` |
| `world` | `kind` (a row in the starter's worlds: meadow, desert, snow, dark_forest, flat ...), `seed`, `hour` it begins, `day_minutes`, `weather` |
| `look` | colours laid over the world's own: `light`, `sky`, `mist`, `ground`, `leaf` |
| `hero` | `name`, `weapon` (sword, axe, spear, bow, fists, staff), `shield`, `hp`, `run`, `tint`, `wear` |
| `can` | what he can do; a key for what is not here does nothing |
| `foes` | rows: `name`, `body` (a figure the starter has), `hp`, `blow`, `run`, `size`, `tint`, `count`, `again` (seconds until it is back), `after` (seconds before it first comes), `at` (`round`, `far`, `[x, z]`, or a place's name) |
| `goal` | `fell` or `gather` (`what`, `count`), `reach` (`at`), `last` (`seconds`); a time limit in `seconds`; `say`, `won`, `lost` |
| `sound` | `music` and `place`, names in the starter's sounds |
