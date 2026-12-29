# Survival and crafting

He wakes with nothing on a shore, and an evening later he stands before his own house with a sword he made. Seen from behind or from above. Robin's own is Skargard (Viking age; 2D first, then in Godot); most numbers here are from it.
Craft pages it leans on: `craft/building.md`, `craft/fighting.md`, `craft/level-design.md`, `craft/movement-and-physics.md`.

## Its heart

**A place that was hostile becomes his.** Everything he owns he has taken out of the land with his hands, and each thing makes the land a little larger.
- **Prepare, go, come home.** The way home at dusk with a full bag is the best minute of the kind.
- **It rewards; it does not punish** (Robin). No hunger that kills, no thirst, no wetness, no wear and repairs. He who eats, sleeps under a roof and sits by a fire is *better* than plain. Fear comes from the dark and from beasts, not from a meter.
- **Walking about must be lovely by itself**: "It should be entrancing to walk around in the world" (Robin, 2026-12-28).

## The smallest loop, built first

A meadow by a wood and a shore. He picks up a branch and a stone, makes an axe, fells a tree, a boar comes, he eats by a fire he laid, night falls, he sleeps under the roof he put up. Fifteen minutes.

**Good means**: felling the tree is a pleasure (each blow seen on the trunk, the lean, the crack, the fall); the first tool is in his hand within two minutes; when night falls he *wants* to be inside.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | Walking in a lit, living piece of land | he strolls without a task |
| 2 | Picking, felling, breaking: instant for small things, blows for large | the axe feels heavy |
| 3 | A bag, ten recipes, a bench | no menu is open longer than ten seconds |
| 4 | One beast that flees, one that fights | he plans before he goes near |
| 5 | Night, fire, torch | he looks at the sun |
| 6 | Building: twelve pieces | the first hut stands within ten minutes and looks like one |
| 7 | Food and rest as gifts | he cooks before a journey |
| 8 | A second place that cannot be reached at once | a boat, a bridge, a warm cloak |
| 9 | People, a thread of quests | `craft/story.md` |
| 10 | A danger to which all of it leads | a cave, a beast, a raid |

## Starting numbers

| What | Number |
| --- | --- |
| a day | 25 to 30 minutes, night a quarter of it; sleep skips it |
| a tree | 3 to 5 blows, 9 to 14 wood; the great ones 9 blows with a better axe |
| a stone, a bush, a branch | at once; loose ones enough for the first tools within a minute's walk |
| growing back | small things by the next morning, trees after 4 days, rocks after 5 |
| the first axe | 3 wood and 2 stone; the first house about 60 wood |
| making | 1 to 1.5 s a thing |
| new recipes | about one each four minutes in the first hour |
| beasts | boar 58 health, wolf 64, a sword 9 a blow (`craft/foes.md`) |
| wolves | three or four, at night only, two minutes of peace after a pack |
| cooked food | +20 to +40 health for 10 to 20 minutes, two dishes at once (first settings) |
| rested | a night under a roof with a fire: breath comes back faster until the next evening |
| falling | he wakes where he last slept; what he carried is not lost (Skargard) |
| a chapter | an hour for one who knows the way, an hour and a half to two for him |

**One chain of stuffs** a chapter: wood and stone, then flint and hide, then copper and wool. Each opens the *place* where the next is found, never a number alone. A better tool saves a whole blow or it is not better.

## What carries it

- **Everything is what it looks like**: a trunk gives logs from the trunk itself, a deer hide and meat at a table or where it fell. No boxes that pop.
- **Each thing has two uses at least**; what has none is not picked up.
- **Making is seen**: "a tick shows only what can be made now"; a recipe appears when he first holds what it is mostly made of.
- **A house does something**: a roof keeps the night out, a hearth cooks and rests, chests near a bench lend to it.
- **Seasons and weather change what one does**, not how much one suffers: ice carries him to new islands, a storm hides his steps.
- **Work goes on without him** later: a drying rack, a field, a fellow who fells wood. Not before he has done it by hand a hundred times.

## Taking from Baldr

`starters/godot-3d/` for the best picture, `starters/web-3d/` for a link or a phone, `starters/browser-2.5d/` from above. `library/models/` (trees, rocks, houses, tools, beasts), `library/sounds/survival/` (axes, steps, places). `concepts/examples/first-night.json` is the night of this loop as a file: played by the web starter's bot on 16 seeds, one who never steps aside lived through it 6 times, one who does it a third of the time 13, the better ones 15.
Felling, making and building were not in the 3D starters when this was written: look there first, then build them in the order above.

## What goes wrong

| What | Mend |
| --- | --- |
| Ten systems before the axe is good | steps 1 and 2 until he smiles |
| The land is too large and empty | things in the way, a thing in sight; 365 by 310 m is a whole first island |
| "too many hills" (Robin) | flat land, one hill worth climbing |
| Gathering is walking between single trees | groves; loose stuff on the way he goes anyway |
| The bag is a chore | big stacks (99 and up), a chest that sorts, making that takes from near chests |
| The same recipe in five colours | fewer, each with a use of its own |
| Night is black and dull | moonlight, shapes against the sky, lit windows; a slider (`craft/light.md`) |
| The long pole: one stuff took four minutes each while the rest took one | time every step with a bot, cut the longest (Skargard: pelts) |
| Building refused without saying why | `craft/building.md` |

## Three ways to make it one's own

1. **A land that keeps what you do**: paths wear where he walks, felled woods stay meadows, spared beasts come nearer each day.
2. **One night, one island**: rounds of 40 minutes; at dawn a boat leaves with what he can carry, and the next island remembers it.
3. **He is small**: a mouse-sized hero in a garden; a leaf is a roof, a beetle a bull, rain is a flood. The same systems, a new eye.

## Testing it

- **A bot plays the chapter by the keys**: gathers, makes, builds, hunts, sleeps; prints when each thing was first had, falls, trips home. Read for the longest dry stretch and the longest pole.
- **Is there enough?** Count wood, stone and beasts within 100 m of the start against the first house's cost, for ten seeds.
- **Save and load** at night, in a boat, with a half-built roof, with a full chest.
- **By eye**: the same meadow at four hours and in rain; the first hut from the hill.
- **By hand**: he fells ten trees. Does he still like the tenth?

## To ask him

1. Which of these is its middle: building, hunting, exploring, or surviving the night? 2. One made land, or a new one each time? 3. People in it, or alone with the wild? 4. How long until the first night, and shall it frighten?
