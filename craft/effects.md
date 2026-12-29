# Effects: hits, sparks, magic, fire, smoke, lightning, numbers

What makes a deed visible. How a blow feels in play: `fighting.md`. The light that fire gives: `light.md`. In Godot: `starters/godot-3d/game/src/bits.gd` (all that flies), `edge.gd` (sweeps, rings, stars) and its shaders.

## The rules that matter most

1. **An effect says what happened, where and how hard.** If it says nothing, take it away.
2. **Fast in, slow out.** Full size within 0.03 to 0.06 s, then it eases off for 0.2 to 0.5 s. An effect that grows slowly looks like a balloon.
3. **Few and shaped beats many and round.** Twelve chips with corners, thrown one way, say more than two hundred glowing dots.
4. **It has a direction**: away from the blade, along the shot, with the wind. Only what bursts goes round about.
5. **Three layers:** a flash of one or two frames, the shape itself, and something that stays a while (dust, a mark, embers).
6. **Made of the same stuff as the game**: ink in an inked game, thrown paint in a painted one. Soft round glows from a pack look bought.
7. **Never a white or red screen, never a shake** (Robin). The light falls on the place instead.
8. **It never hides the foe's next move.** A foe's telling is clearer than the player's own sparks.

## Hits

| What | How it was made | Game |
| --- | --- | --- |
| the mark | a small star where edge met body, open for 0.08 s, drawn on the foe's side and never on the hero's own back | Skargard |
| chips, blood, sparks | 6 to 14 pieces, 2 to 5 cm, out at 2.5 to 5 m a second in the blow's direction, falling at 9 to 12, gone after 0.35 to 0.95 s | Skargard, `KINDS` in `bits.gd` |
| blood | where it went in, as a spray back out of the wound; drops drawn larger with distance; the same three dark reds | Skargard |
| thrown paint ("Thrown paint i think", Robin) | a splash with arms: 0.7 m for a hit, 1.25 for a kill, 3.3 for the head, with 12, 20, 46 drops; a stain that stays; red for nothing else in the game | the shooter |
| iron on iron | a ring that opens, broken like a line drawn by hand, sparks that bounce | Skargard |
| parry | the same, white, larger, and time nearly stands | Skargard |
| a tree | chips from the cut itself, leaves from above, the crown shakes 0.5 s | Skargard |

- **The body answers too:** blinks lighter for 0.1 to 0.25 s (its own colour raised, not painted white) and shivers.
- **Stone, wood, water, sand, flesh each give their own.** Dust from dry ground, a clod from turf, a splash.

**A blade's sweep** is a thin crescent, pale and see-through (at most 0.35), narrow at its tail, there only while the edge is quick (0.1 s) and gone 0.08 s after. It follows where the blade really went. Thick, white and long looks like a toy.
**A shot's trail:** a streak from tail to head turned to the eye, never thinner than one can see, gone in 0.1 s.

## Numbers and rewards

- **Small, up from where the blow landed**, pop to 1.28 and settle, up half a metre, gone after 0.7 s; the great ones larger and another colour, not longer. A setting to turn them off.
- **Many at once:** each a little aside; add those within 0.1 s together.
- **What he has won flies to him**: a hop up, then quicker and quicker to his chest, a small sound as it lands. The number in the corner grows when it lands, not before.
- **A chest:** a line of light in the crack first (0.45 s), the lid, light upward, then the thing itself turning (Drok). Rare things have a thin pillar of light seen from afar; common ones nothing.
- **A level gained:** a ring along the ground, a few rising sparks, a warm light on the hero for a second. One great effect, not five.

## Magic

**What reads as strong:** deep colour at the rim, bright in the middle, nearly white only in the core. The other way about is a lamp. "too primitive and geometric" (Robin, Zite) was perfect circles and straight rays: break the edge with noise, let it be drawn.

1. **Gathering** (0.15 to 0.5 s): things drawn **in** towards the hand, the light on him grows, a low sound rises. This is what makes the rest feel strong.
2. **Release**: one frame of dark or of stillness, then out. In Zite the bolt left 134 ms after the press.
3. **Flight**: a head with a shape that says where it is going, a tail that breaks up, its own light on the ground.
4. **Arrival**: larger than the flight. Flash, ring along the ground, pieces, a mark that stays and fades.

- **Each school its own shape, not only its own colour**: fire licks upward and eats itself away; frost grows in straight needles and stays; lightning is there and gone; poison creeps along the ground; holy light falls from above; shadow draws in.
- **On the ground, where it will strike, is shown first**: an edge that is clear and a filling that grows to it. Red for danger to him, his own in another colour.

## Fire and smoke

- **Flames begin on the logs**, uneven, three to seven tongues of different height; each is a shape eaten away from above by noise that rises through it; dark red among the sticks, orange, yellow, nearly white only low in the heart. No outline.
- **Sparks** now and then, drawn up and aside, out after 1 to 2 s. **Embers** on the bed that breathe.
- **In 2D:** ten pictures at 12 a second, three colours inside each other. A flame of two pictures: "They are static and look ugly." (Robin)
- **Smoke** is the sky's colour, not grey: puffs that rise, widen, go with the wind and thin out; its foot lit by the fire at night. From a roof all day: the best sign of life in a village.
- **It gives light** that flickers slowly and only by a tenth. A fire that lights nothing is a sticker.
- Lower under a kettle, thinned out when it stands close before the eye.

## Lightning

First: "The lightning looked horrible" (Robin, 2026-12-29); it was a zigzag of a few straight parts. What replaced it (Skargard's `bolt.gd`, not in the starter):

- a path of some **300 short steps** that wanders at every size and never more than 49 degrees off its way; **forks at 20 to 42 degrees**, going down and out, thinner, that die before they meet anything;
- a core as thick as an arm, a violet light round it;
- **in time:** 0.11 s a faint leader, **0.085 s at full light**, two or three weaker beats without the forks, over at 0.5 s, and then half a second darker than before;
- while it stands it is the land's light, from its side, with sharp shadows; sparks that bounce, a scorched mark; the thunder after it by its distance.

## Dust, leaves, breath

Small and always there: dust at each step on dry ground when he runs, a puff at a landing, drops from an oar, breath in the cold, motes in a beam of light, leaves that let go in a gust. Each is next to nothing; together they are what "alive" means.
**A large cloud of dust hides**, so it is thin, low, and gone within a second.

## Speed

Streaks only from 70 km/h in the edge of the picture, a trail behind the wheels from 60, a tremble of the car (not of the eye) over 120 (MrDriver). The lens may widen by 5 to 10 degrees, slowly.

## Making them

- **All pieces of one kind are one draw** (`MultiMesh`, `InstancedMesh`), a pool of some 700; the oldest goes first.
- **Never make a material in the moment it is needed**: each kind is drawn once, out of sight, while the game loads. The first bolt cost 129 ms.
- **Adding light on light** (`blend_add`) turns white where many overlap: use it for sparks and cores, ordinary see-through for the rest.
- **See-through things are sorted by their middles and drawn after all else.** Large ones that cut through each other flicker: split them, or cut them out with a pattern of points (`dither`).
- **Soft edge against the ground**: fade by how near the thing behind is (depth), or smoke shows a straight line.
- **A picture grows by its own clock, stopped when the game stops**: during a blow's pause the sparks stand still too.
- Look at it as **five moments in a row** (0.02, 0.06, 0.12, 0.25, 0.5 s), by day and by night, from the player's eye.

## What looks cheap, and what to do

| Cheap | Better |
| --- | --- |
| round soft dots | shapes: chips, flakes, tongues, drawn stars |
| rainbow, neon | one colour with a dark rim and a light core |
| everything glows | glow for one thing at a time |
| the same burst each time | three kinds, turned, 0.85 to 1.15 of the size |
| it stops dead | thins out, shrinks, falls, or stays as a mark |
| it floats on top of the world | it lights the ground, throws dust, leaves a stain |
| larger and larger for later weapons | another shape, another sound, a longer silence before |
