# Which kind of game

One page a kind: what makes it good, the smallest loop to build first, the order after it, numbers to start from, what to take from Baldr, what went wrong, how to test it, and at the end what to ask Robin.
**Read the one page, then build its smallest loop.** Not two pages, not the whole order.

## How to choose

1. **His own line decides.** Take the verb out of it: "drive", "build", "level up", "sneak". The verb is the kind; the setting is not (a Viking game may be any of these).
2. **Two kinds in one line**: one is the heart, the other gives it a reason. Ask which one he would keep if only one could stay. Build that one's loop, and take one step of the other's.
3. **The view and the machine** choose the starter, not the kind: `engines/README.md`.
4. **It fits none**: write its heart in one sentence, its loop in three (what he does, what answers, why again), and take the page nearest to its *verb*. After the first evening write its own page here.

## The kinds

| Kind | View | Starter | First playable loop | What makes or breaks it |
| --- | --- | --- | --- | --- |
| [Old-school role-playing game, alone](old-school-rpg.md) | behind | `godot-3d` (a link or a phone: `web-3d`) | one field, one town square, levels 1 to 6 | the blow, and always something near to become |
| [Survival and crafting](survival-and-crafting.md) | behind, or above | `godot-3d`, `web-3d`; above: `browser-2.5d` | wake, axe, tree, fire, first night | felling a tree is a pleasure; no punishing meters |
| [Action adventure](action-adventure.md) | behind, or above | `godot-3d`, `web-3d` | five rooms and one tool | "now I can" |
| [First-person shooter](first-person-shooter.md) | his eyes | `web-3d` | one street, five men, one gun | the gun; never swarmed, never lost |
| [Driving](driving.md) | behind the car | `driving-3d` | one loop of road, one load | the bend; free again two seconds after a crash |
| [Platformer, from the side](platformer.md) | side | `side-scroller` | one stage, two beasts | the jump |
| [Board, cards, dice](board-card-dice.md) | flat | `phone-pwa` | twelve squares, one fight | a choice between any two rolls |
| [Puzzle](puzzle.md) | flat | `phone-pwa` | ten boards | the moment of seeing |
| [Grinder and idle, on a phone](idle-and-grinder-phone.md) | above | `phone-pwa` | one beach, five levels | three minutes that leave something behind |
| Two minutes, one thumb, alone (on the bus) | flat, or side | `small-2d` | one round of ninety seconds, the next one tap away | the one press, and when *not* to press |
| [Strategy, towns](strategy-and-building.md) | above | `web-3d`, `browser-2.5d` | five houses and one lack | what is wrong can be seen |
| [Party, short rounds](party-and-short-rounds.md) | one screen, or phones | `small-2d`, then `web-3d` or `phone-pwa` | ninety seconds, one rule | the people on the sofa |

An idea to be tried within the hour, whatever its kind: `concepts/README.md`; in 2D most often `starters/small-2d/`.

## What holds for every kind

- **The one verb first, in grey, alone.** Running, striking, jumping, turning a card. Nothing else is made until doing it for a minute is pleasant.
- **Then the loop, small and whole**: from the start page to the end and again, with a real sound and a real light.
- **Then him.** What he says goes into the order before anything on the page does.
- **One new thing at a time**, each with a way for him to try it at once (`principles.md`).
- **Numbers on these pages are first settings.** "Felt" stands only where Robin has felt them. Put his word beside the number when he does.

## The tables of the role-playing game

`rpg/` holds rows ready to use, with neutral names: `levels.json`, `classes.json`, `skills.json`, `beasts.json`, `zones.json`, `items.json`, `shops.json`, `helpers.json`; `rules.mjs` (the formulas) and `check.mjs` (checks the rows, then plays six classes to level 60 and prints time, money, falls and dry stretches).

```
node genres/rpg/check.mjs            all of it, about 20 seconds
node genres/rpg/check.mjs --quick    fewer lives
node genres/rpg/check.mjs --to 20    the first chapter
node genres/rpg/check.mjs --fit      works out the xp anew from the wished minutes, and writes levels.json
```
