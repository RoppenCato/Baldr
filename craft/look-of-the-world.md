# The look of the world: ground, trees, water, sky, towns, rooms

What makes a place beautiful, and never square or empty. Where things go and how far apart, for play: `level-design.md`. Light first: `light.md`. Trees, stones, houses, furniture are ready in `library/models/`.
In Godot most of this runs in `starters/godot-3d/game/src/world/`; in a browser in `starters/web-3d/src/view/`; from above in `starters/browser-2.5d/`.

## The rules that matter most

1. **Nothing outdoors is square.** Kinds of ground meet along ragged curves, shores curve, walls follow the land in angled runs. "Make sure its not so square and empty." (Robin, 2026-12-26, the shooter)
2. **Three distances in every view:** something near enough to touch, the place itself, something far in the haze.
3. **Groves and clearings, never an even sprinkling.** Thick here, open there, undergrowth near the trees, room to walk and build between.
4. **Everything stands in the ground, not on it**: roots and stones sunk in, grass over the foot, a shadow under it.
5. **Something always moves:** grass, leaves, water, clouds' shadows, a bird, smoke.
6. **Every thing has a reason to be there.** Then chance may decide which one and how it is turned.
7. **The same thing twice is never seen in one look:** three to six kinds of each, turned, a little larger or smaller, each its own shade.
8. **"It should be entrancing to walk around in the world"** (Robin, 2026-12-28). Test: stand still for ten seconds anywhere. Is there something to look at?

## Scale

- **A world in 3D feels smaller than the same map from above.** An island of 180 m was small, 365 by 310 right (`lessons/3d.md`).
- **Trees twice what one first draws**: five to six men high, 10 to 13 m; the great old ones 22. "maybe twice the size is better" (Robin).
- **Houses:** a cottage 6 by 7 m, houses 6 by 9 to 13.5, a hall 9 by 30; walls 2.9 m. "Fix the house sizes... way too small today" (Robin, 2D).
- **A mountain** of 140 m on a wide foot, with haze over its upper half and small bent trees near the top: these three say "high". Buttresses and cracks on the steep sides, ledges in grass; a smooth cone is a heap of sand.
- **Something high in sight from everywhere**, to walk towards and to look out from.

## Ground

- **At least four things mixed:** two greens in soft patches of some 30 m with smaller ones of 8 in them, a drier tone on ridges, darker and lusher in hollows; then bare earth under trees and where people walk; then small noise of a hand's size. One green is a billiard table.
- **Where two kinds meet, their edge is a curve plus noise**, with some of each beyond it.
- **Steep means rock**: it begins to show at 33 degrees and is bare from 52 (`ground.gdshader`), a little moss on its upper sides.
- **A beach is wide and warm**, broad here and narrow there, a dark wet band by the water, a line of weed and driftwood, stones in groups. No green on sand.
- **Paths have a purpose** (Robin): from door to door, to a well, a view, a cave. Trodden: bare in the middle, grass coming in from the sides, bending round what stands there. Nowhere else.
- **A tile picture shows its square after three repeats.** Mix two sizes of it that do not divide each other, turned against each other.

## Grass and small things

- **Blades in tufts, by instances**, higher in lush patches and by the foot of things; root dark, tip light; the colour is the ground's own at the foot, so there is no seam.
- **Each blade thins to nothing at a distance of its own**, spread over some 40 m. All at one distance is a circle that walks with him (Robin's "invisible circle").
- **Gusts go over it** as bands, slow. It bends from his legs and nothing else of it follows him; none stands right before the eye.
- **Dealt into tiles** (Skargard, and the Godot starter: `src/world/small.gd`, `Row`). Each blade's own number says which tile it is in, and a tile has a fixed place in the world, with true bounds: as low and high as the land is there, and as far out as a blade leans in the hardest wind. What is behind him is then left out.
  In a tile the blades lie in order, those seen from farthest off first, and of a tile some way off only the first so many are drawn. Bounds change only when the eye crosses a tile's line. At 3440 by 1440 it gave 0.6 to 1.2 ms of 8 to 11 looking level and 1.4 to 1.6 looking up, for some 70 more things to draw.
  **The proof that it is the same grass:** stop the clock, draw the same eye the old way and the new, point against point; and the old way once in reverse order, to learn what the order alone changes. Then reckon every blade after without a picture, and make a fault on purpose: bounds a metre too narrow were seen in one picture of sixty. Count triangles too: milliseconds lie on a shared card. In the starter it is `tests/grass.gd`.
- **Flowers in patches of one kind**, not mixed one by one. Ferns in shade, heather on dry ground, reeds in water.
- **Loose things:** twigs, cones, pebbles, leaves under trees. Cheap, and the ground stops being a carpet.

## Trees

- **Trunk, limbs, twigs, then leaves on the twigs' ends.** A ball on a stick reads as a toy. Light must come through somewhere.
- **Every kind has its own outline and its own place**: spruce dark and pointed in the cold, oak broad and alone in a field, birch light at the edge, pine bare below on rock.
- **Leaves lit by the crown's own round form** (normals pointing out from the middle of the crown), or every leaf glitters on its own.
- **They move in three ways:** the trunk a little and slowly, limbs in their own time, leaves quickly.
- Far off: `models.md`, triangles.

## Water

- **Depth decides the colour**: clear over the sand, green, then blue. Reckoned along the way light really bends into it, or a shelf shows as a drawn edge.
- **White is lace**, in threads and holes, at the shore and on crests; a white sheet is a pale plate. It comes and draws back over the wet sand.
- **The sky lies in it, faintly near and fully far off** (0.46 of it at 8 m, all at 85 m), more at a low angle.
- **Lakes have no waves** (Robin), only small ripples and rings; reeds and lilies at the edge. Rivers have threads that go with the stream.
- **At sea:** two or three long swells and one short from another direction. Boats ride the same reckoning as the picture uses.
- **What swims leaves rings**: light outside, dark behind.
- **Something in it**: fish near a jetty, once in a while a great shadow far down (Robin: "causing fright and terror", never an attack).

## Sky and weather

- **Deep blue above, pale at the horizon.** Low sun: bands of gold, peach, a pale clear strip, then blue, not one wash.
- **Clouds have form**: heaps upon heaps, lit on the sun's side, blue-grey below; flat ones and mares' tails high up behind them; a low bank round the horizon. "The clouds look kinda crap tbh." (Robin) was one noise laid over the whole sky.
- **A new sky each day** from a few (great heaps, many small, tails, banks, nearly clear); they drift slowly and never jump.
- **Stars in three sizes**, more small than large, none through clouds. A moon that waxes.
- **Weather comes and goes slowly**: first the light and the wind, then the clouds, then the rain; wet ground darkens and shines after it. Rain as streaks near and grey air far; nothing in front of the eye that hides the play.
- **Birds in the sky, insects in the evening light, leaves in autumn.** Small life that plainly cannot be hunted (Robin, 2026-12-29).
- **Seasons** change ground, leaves, light and sound together, over 8 seconds (snow lies down over a minute), when the player has chosen it.

## Villages and towns

- **It works as a place first**: water, a way in, a middle, people's own yards; doors face paths; no lane ends in a wall. Then beauty.
- **Not crowded, not in rows.** Houses turned a little to each other, in twos and threes; a tree, a bench, a woodpile, nets, a cart: **what lies in a yard tells who lives there.**
- **Real old towns as the measure**, seen from above: lanes follow the hill, the great building is highest, walls run angled (Robin, 2026-11-30: never square).
- **A town's wall is thick and high**: 3 m through, a walk at 7 m, buttresses, worn and mended places. "Still too square. But maybe the walls look better if they are much larger, thicker and has more texture." (Robin)
- **Three materials for each people**, and one of them only theirs. Planks, logs and daub between plain posts are the old north; black and white timber is Tudor.
- **At night warm windows**, one fire with people, dark between.

## Rooms and caves

- **Not plain, square and empty** (Robin, 2026-12-27): posts, a beam, a step, an alcove; something hangs from the roof, something leans in a corner; the hearth in the middle.
- **Things along the walls and one group in the room**, the way free (`level-design.md`). Each room has a trade: what is done here, and what was just left lying?
- **A cave:** a squeeze before each great hall, so that the hall is great; dripstone from both sides, a pool, a stream; thickest dressing by the walls (Skargard: 3,200 things of 57 kinds) and each hall something of its own (Robin: never empty and "stoney"). Small harmless life. Tunnels short.

## The order to build it in

light and sky → ground's form → ground's colours → water → the large things (hill, wood's edge, houses) → paths → trees and stones in groves → small plants → what people left → what moves → sound.
Take a picture after each from three fixed places at the player's size. **When a view is dull, first add what is far and what is near; then break the middle.**

## What looks cheap

| What one sees | Mend |
| --- | --- |
| things in even rows, one size | groups of odd number, gaps, three sizes |
| a flat field to a sharp horizon | haze, a far hill, trees that break the line |
| stones on the lawn | sink them by a third, grass and earth round the foot, a few small ones beside |
| all greens the same | patches, seasons, each tree its own shade, a yellow one here and there |
| a village from a box of blocks | turn the houses, let yards grow into each other, a wall that leans, moss to the north |
| a wall like cast concrete | rows that waver, stones that stand out, a repair, dirt at the foot, growth on top |
| bright paint on everything | everything duller, then one clear colour on what matters |
