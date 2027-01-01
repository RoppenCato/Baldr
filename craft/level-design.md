# Places: levels, islands, rooms, villages

What went wrong before: `lessons/world-and-levels.md`. How it looks: `craft/look-of-the-world.md`. Pieces he builds himself: `craft/building.md`.

## The rules that matter most

1. **Each place has one thing that no other has**, it is the largest thing in it, and he does something with it. The train that is robbed, the bridge that falls, the hall that burns.
2. **He always knows where he could go**, and is never told that he must. Something high, lit or moving is in sight from every open spot.
3. **Large comes from things in the way, not from distance.** A hill that hides, a bay to go round, a wood that opens.
4. **The way is walkable before it is pretty.** Grey boxes, a man through every door both ways, then the dressing.
5. **A rhythm**: something, a rest, something larger. Never two fights without a breath between, never a minute without a thing to look at, take or fear.
6. **Logic before variety.** Why does it stand here? Who lives in it, what do they do, where do they go? Then chance decides which and where, never whether it makes sense.
7. **A level is as long as what it asks**, not as wide as it is. "It only takes like 5 min to clear a level" (Robin, 2026-12-24, Shooter).
8. **No gates, keys or locks in an open world**: he struggles where he does not belong yet (Robin). In a level with rooms a key is fine, and it is found before its door.
9. **It lies in data**, and one reader checks it and says in plain words what is wrong.

## Sizes that worked (metres)

| What | Number |
| --- | --- |
| a man, his eye | 1.8 and 1.65 |
| a door | 2.15 high, **1.2 wide at the least**, 1 m free inside |
| walls of a house seen from behind | 2.9: higher than a man by far, for the eye goes in with him |
| a room to fight in | 6 by 8 at the least; a passage 2 |
| a step, a wall to climb, a fence to jump | 0.35, 1.45, 1.0 (never within 10 cm of the jump's height) |
| from one thing to do to the next | 40 to 80 m on foot: 10 to 18 s |
| an island one begins on | 365 by 310 felt right, where 180 felt small; a minute across at a run |
| to the top of the great hill | about two minutes; in 23 s it "didnt feel big" |
| flat ground | only 7 % of it steeper than 15°. It was 46 %: "too many hills ... It needs to be more flat" (Robin, 2026-12-28) |
| between two camps | 34 |
| things to meet at sea | about every 300 |

## A level with rooms and foes (from the shooter)

Written as **parts**: each has a sentence of what is to be done, what makes it done (a thing taken, a man down, a door open, a place reached) and the way to it. That one list gives the task on the screen, the save points, the mark on the ground and the test player's way.

- **One new thing a level**: a weapon, a kind of foe, a way of moving. Met alone first, then mixed, then under pressure.
- **The first foe alone**, with cover before him and his back half turned.
- **Two ways into every large fight**, one of them quiet or high.
- **Cover** every 6 to 8 m where men shoot; open water and long lines need something to hide behind.
- **A save 1.5 s after a part is done and all is quiet.** After a fall he has at least 60 of 100 health and some rounds.
- **The gold mark.** Thirteen lines told Robin where to go in the mountain town, and he got lost: they named places he had never seen. So: from the goal walk outward over the net of squares (`foes.md`), 5 000 squares a step; from where he stands follow the numbers down, and set a mark at the farthest point of that way he can see, with the metres left. Made anew when the goal moves. A lever or key comes before its door by itself. It can be switched off.
- **An end that counts**: found, felled, time, falls; and one thing left to find.
- **A quiet place between levels** where nothing is used up: a ranch, a camp, a ship.

## An open land

1. **The shape first**: coast, one hill to see from, two or three kinds of ground that meet in ragged curves. Never squares, never straight borders.
2. **Then the places**, by reason: a farm where it is flat and sheltered, a harbour where it is deep, a shrine where it is high.
3. **Then the ways between them.** A path leads from somewhere to somewhere; one to nowhere is taken away (Robin, 2026-12-28).
4. **Then the woods**, in groves with clear ground between and undergrowth near the trees. Room to build and to fight.
5. **Then what lies about**: enough loose wood and stone for the first tools within a minute.
6. **Then the small life**, and last the danger, farther from the start the harder.
- **A high spot on every island** shows its own map and nothing more; from it a few things draw the eye: a smoke, a sail, a cave's mouth. Few (Robin, 2026-12-29).
- **Everything made by rule, in a controlled way**: a seed gives the same land; what is wrong is mended in the rule, not by hand in the land.
- **After the land has moved everything is set on its ground again**, by the same script.

## A village

- **The yard is the plan.** Doors look at it, the largest house has its best side, work stands at the edge, and the smith away from the thatch.
- **One winding road**, narrow at the ends and wide in the yard; ragged edges; a worn step at every door.
- **Not a ring of houses in clean grass**: a woodpile, a cart, washing, a bench by the wall, trodden earth, hens.
- **Fences follow the land** in angled runs, never a square (Robin, 2026-11-30).
- **People have a day**: work, the fire, the bed; one is in the wrong place. 3 to 5 on a farm, 10 to 15 in a village. How they fill it: `craft/daily-life.md`.
- A town is checked against pictures of real old towns; it climbs, its lanes bend, its walls are thick.

## Inside

- **Never plain, square and empty** (Robin, 2026-12-27). A room tells who lives there: three large things, five small, one odd.
- **A cave**: short, tight passages before great halls; each hall with its own thing (water, a fallen tree, bones, light from above); small harmless life; dark beyond the torch, never dark for its own sake.
- Light leads: the way on is a little brighter, or warmer.
- Nothing large stands in the first step inside a door, and nothing where the eye must stand behind him.

## Building a level reader

One file a place, read by one function that **refuses with a sentence**: "the start stands in a wall", "nobody can walk through the door at 12, 40", "the star in the attic cannot be reached", "two things are called key". Fill in what is left out. What is special to one place stays in its file. A made-up place of ten lines proves that the code knows no names.

## Testing it by script

1. **The way**: from the start through every part by the net of squares; every door both ways; every lock shut alone, with the others open.
2. **The stretches**: walk it and name each more than 10 m long where no man is within 20 m, nothing solid within 4 m, nothing to take. Those are the dull or the deadly ones.
3. **A bot plays it**: time of each part, falls, where. A person needs two to three times as long.
4. **The wanderer** for ten minutes: where does he get stuck?
5. **What was never met**: count that each thing placed was seen once in twenty runs.
6. **Pictures**: from the start, from each part's beginning, from the high spot, from inside each door. Is the next thing in sight in each?
