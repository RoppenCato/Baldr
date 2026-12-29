# Building by hand: houses, walls, roofs, camps

For games where the player builds. "Windrose feel VERY GOOD to build in. Probably the best" (Robin, 2026-12-28); after it, games where pieces fit themselves to the gap. The measure: **easy, smooth and snappy.** Numbers are Skargard's.

## The rules that matter most

1. **It is where he looks, and it stays there** until another place is clearly better. A ghost that hops between two places is the worst fault building can have.
2. **One press, one piece, at once**, with a sound and a puff. Held, it goes on along the row.
3. **Everything comes back.** Taking down gives all of it back; Z undoes the last forty, both ways. Then he dares.
4. **Why not is shown, not said**: the piece is red, what stands in its way reddens too, and thin lines hang down where nothing would hold it. Words only when he presses.
5. **The game helps where help is dull**: boards end at the next wall, a wall fits under the slope, the roof closes itself at the top.
6. **Leeway**: 12 cm into a stone or a bank is fine. Never inside it.
7. **He can always walk in what he has built.** No bed on a stair, no roof too low for his head or for the eye.

## The hand

| Key | What |
| --- | --- |
| B | building on and off |
| look, left | lays; held, on along the row, the next only when the look has left the last |
| wheel | turns, 45° a notch where it holds on to something, 22.5° free |
| Ctrl and wheel | higher, lower: 10 cm a notch, 20 when turned fast |
| Q, Shift Q | the piece's own points: corners, middles of edges, middle, foot, top |
| V | the same as the one he looks at |
| X | free, without snapping |
| F | takes down what he looks at: it glows red, what would fall with it orange |
| Z | undoes |
| right | the board of pieces |

Reach 10 m, a roof 15. For a phone: the ghost before him, large buttons for lay, turn, up, down, undo (not tried).

## Where a piece goes

Weigh the places near where he looks, in this order, and take the best:
1. **corners** that meet the corner of a piece that stands, 2. **the next in the row** he is laying, 3. **edges** of walls, floors, rafters, 4. the open ground.
A place's worth = how near it is to his look + how well it fits + **a gift to the one it has now**, so that it does not flicker. When he turns the wheel or presses Q his word goes before all of it.

**Fitting to the gap**: where there is less room than the piece needs, the shader leaves out what is too much and the piece's corners and body are cut to the same line; never narrower than 0.28 m. A wall ends under the slope in the same way. Laid freely (X) it stays whole.

**Uneven ground**: a floor on posts, level, each post as long as the ground asks, 5 m at most. Without it nobody builds on a slope.

## What holds it up

- **On the ground a piece holds 100. Each piece further loses its own share of what its best neighbour holds**: a floor 20, a beam 19, a slope of roof 16, a wall 12, a post 9, a wall of great logs 7. At nought it cannot stand. The ghost goes from white toward red as it nears it.
- Pieces hold on to each other where their points come within 16 cm.
- Reckon it anew only round what has changed. What loses its hold tips, drops, hops and breaks, and gives back what it was made of; a chest gives its things. The same reckoning shows in orange what would fall.
- Be generous. It is there so that a tower means something, not to teach engineering.

## Making it worth it

- **A reason to build**: a night's rest gives a gift in the morning, larger with a roof, a fire and furniture. Never a punishment for sleeping outside.
- **A reason to furnish**: things on the walls, rugs, tables that hold what one lays on them. A room counts, not the tenth chair.
- **A reason for a second house**: people who come to live there.
- **Life by itself**: smoke, light in the windows at night, the grass worn where he walks, hens.
- **For those who do not like it**: one ready small hut as a single piece (not tried).
- **An empty flat island on the start screen, everything free**, for trying (Robin, 2026-12-29).
- Nobody builds in a village where others live (Robin).

## Pieces to begin with

Twelve make a house: floor, floor on posts, wall, half wall, wall with a door, wall with a window, gable, roof slope, roof corner, stair, post, beam. One stuff. Then a fire, a bed, a chest, a bench, a door. The second stuff only when the first feels good. Modules of 2 m, walls 2.9 high, everything with a thickness.

## Strategy and towns

Seen from above it is another craft: whole buildings on a net of squares or free with a turn, what each needs shown as a ring, roads that join by themselves (`genres/strategy-and-building.md`).

## Faults we made, and what mended them

| What | Mend |
| --- | --- |
| "Blocked, or not on land", for a tree a step away | it names what stands there, and reddens it |
| A piece could be laid inside a boulder | it lies on top, with leeway |
| The roof needed a ridge piece nobody found | it closes itself; the ridge is a choice |
| A chair could not be drawn up to its table | the two things' own outlines decide, not a fixed distance |
| The ghost could not be seen in high grass | the grass lies down under it |
| One press laid two | the next is laid only when the look has left the last |
| Plants grew through the floor | a laid floor clears them |
| The first piece of each kind stopped the picture for a moment | the shapes are read beforehand, when building opens |
| A house stands in clean grass as if dropped there | worn earth at the door, things against the wall |

## Testing it by script

1. **Build a small house by the same keys**: seconds, presses, refusals. Under two minutes for twelve walls, a floor and a roof (mine).
2. **Sweep the look slowly along a wall** and count how often the ghost changes place: once for each piece's width.
3. **Take away each piece in turn**: what falls, does it come back, does Z bring the same house?
4. **Every piece on every other, on a slope, on a stone, by water**: laid or refused with a reason.
5. **Walk through every door, up every stair, along every edge.** He never sticks, never falls through.
6. **Save, load, compare** piece by piece. A thousand pieces: the frame's time.
7. Then he builds for ten minutes on the empty island.
