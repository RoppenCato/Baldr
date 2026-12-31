# Movement of bodies

For people and beasts in 3D first, drawn ones at the end. Blows as play: `fighting.md`. How a body is made: `models.md`. **The library's hero has 44 movements and the folk 49; look there first** (`library/models/README.md`).

## The rules that matter most

1. **The whole body does it, and it begins in the hips.** Hips, then chest, then shoulder and hand, and the point last. All at once is a robot; the arm alone is "waving a wand" (Robin).
2. **Feet stay where they stand.** A planted foot goes back exactly as fast as the ground does. A sliding foot is the fault everybody sees ("the moon walk", Robin).
3. **The weight is over one foot, and moves before the foot does.**
4. **The back is never stiff** (Robin, 2026-12-29: "like his back is stiff"). Hips and chest turn against each other, the spine bends to the side of the standing leg, the head stays nearly still and comes last.
5. **No two sides alike, no two times alike.** Two arms in the same pose are a doll.
6. **Slow in, fast through, slow out.** The blow takes 0.1 s, what comes before and after takes the rest.
7. **Snappy comes from the start, not from speed.** The first frame after the press already shows the new pose beginning. A sword blow done in 0.26 s was "comically fast, spasmic"; "this feels good": 0.11 up, 0.4 for the blow, 0.2 back (Robin).
8. **No movement makes him wait** (Robin, 2026-12-31: "Like in games where theres a stop animation when you walk it can feel like "running in water" or something. Its best if its snappy."). Setting off, stopping and turning are drawn over what the body does already: speed and heading change at the press, as if the movement were not there, and any key breaks it off. Measured: from the press to his full speed, and from letting go to standing, with it and without; the same to the frame, or it goes.
9. **The eyes go first, then the head, then the body.** In a turn, at a sound, before a step.

## Order in a stroke, measured

| Before the blade lands | |
| --- | --- |
| hips are quickest | 50 to 107 ms |
| chest | 18 to 57 ms |
| hand | 20 to 57 ms |
| point | 2 to 40 ms |

The blade trails 30 to 70 degrees behind the hand and whips through. The weight goes over the front foot **before** the blade lands. The edge leads. Afterwards the body gives (knees, chest) and only then comes back. A heavy blow goes further back and is held a moment, never slower through.
**A blow is measured from the feet up before it is shown** (Robin, 2026-12-31, liked the survival game's and not the new ones, which turned hips and chest just as far): a step of about 30 cm into the first blow, the hips carried 35 cm forward and 15 down, the back heel rising, each blow beginning where the last one ended. The ones he turned down stepped 4 to 13 cm.
**The free hand works too**: back as the other goes forward, or on the shaft.

**Joints do not go everywhere:** a wrist over or under 50 degrees, towards the thumb 28, towards the little finger 40; an elbow works between 66 and 113 in a blow. A hand turned past it looks broken at once.

## Gaits

- **A gait is made for a speed** and played faster or slower with the real one (half to one and a half times still looks right). Ours: walk 1.6 m a second, jog 2.9, run 4.4, sprint 6.8, sneak 1.6 (`library/tools/sculpt/gait.py`).
- **Walk, jog and run share one step clock**: left foot down at 0, right at a half, in all of them. Mixing from one to another then never crosses the feet.
- **A run:** both feet off the ground twice a round, the foot lands under him and not before him, the heel comes high behind. **A walk:** always one foot down, heel first, the hip drops on the side of the leg in the air.
- **The back while he goes**, degrees each way (`starters/godot-3d/game/src/body/back.gd`): hips turn 17 walking, 21 running, 22 sprinting; chest against them 15, 29, 30; the spine leans 14 to the side; bends 4 to 7 forward and back twice a round. The head takes nearly all of it out again.
- **Speeding up he leans in, braking he leans back, turning he leans into the turn.** Small, 4 to 10 degrees, and it comes over 0.15 s.
- **On a slope each foot finds its own ground**, the hips go down to the lower one, the soles follow the slope.
- **Backwards and sideways are gaits of their own**, or the hips turn 45 degrees and the chest stays.

## Layers over the clip

In the engine, each frame, in this order: the clip (mixed) · hips and feet to the ground · lean and back · chest towards what he aims at · head towards what he looks at · hands on what they hold · cloth and hair after all of it. In `starters/godot-3d/game/src/body/`; Three.js: `starters/web-3d/src/view/back.js`, `strokes.js`.

- **Legs go on while the arms strike.** The upper body plays the blow from the spine up, the lower goes on running; standing still the whole body plays it.
- **Strokes are led, not only played:** the hand is brought along a drawn curve towards what is struck, so the blade really gets there (`strokes.gd`). A clip alone always stops a hand's breadth short.
- **What hangs on an arm is a weight**: a tenth of the arm's swing, a little late (`lessons/3d.md`). The shield comes up in 0.15 s with a small overshoot.
- **The second hand is set on the shaft last**, after everything else has moved.
- **Mixing:** from one clip to the next at a rate of 12 a second (most of the way in 0.2 s), quicker into a blow (0.1), nearly at once when he is struck. Longer is mud, shorter is a jump.
- **The game moves the body, the clip never does.** Travel in the clip is taken out, or he slides back.

## Standing, talking, dying

- **A loop at rest is 6 to 12 s with one or two small things in it** (weight to the other foot, a look aside), and breath in chest and shoulders. Never sway the whole body: 22 cm looked drunk.
- **A crowd does not breathe in step.** Each begins at a moment of its own and goes at 0.94 to 1.06 of the speed.
- **Hit:** head and chest go from the blow first, the feet catch up. 0.4 to 0.5 s. The push itself is the game's, 0.35 m light, 0.9 heavy.
- **Death:** the knees go, then the weight. A clip for the first 0.3 s, then loose limbs with weight in every joint (`fall.gd`); stiff planks are what Robin turned down ("die with weight, never stiff").
- **A jump** is four things: a dip of 0.05 s that does not delay the leap, up with a knee, the top where he hangs, the landing that gives. The body lives in the air: arms out, knees move ("he looks a bit stiff in the air").
- **Picking up:** by the knees, not the back; the hand is there when the thing is taken.

## Beasts

- **Look at the real one**, in photographs in a row (Muybridge's horses are free). Which foot after which, in parts of a round (h hind, f fore), and how much of it a paw stands:

| | lands | stands |
| --- | --- | --- |
| walk: cat, dog, wolf, boar, bear and all with hooves | hL 0, fL .25, hR .5, fR .75, the hind foot into the mark of the fore | 55 to 65% (a dog that steps out 45) |
| trot | hL and fR together at 0, hR and fL at .5, at most .1 apart | 35 to 45% |
| gallop | the hind pair .1 apart, half a round later the fore pair .1 apart; all four off the ground when stretched and when gathered | 15 to 30% |

- **hL, fR, hR, fL is a monkey's walk.** Every beast of ours had it until 2026-12-29; it looks odd before one can say why.
- **Each kind has a gait of its own.** A cat given a dog's walk with other numbers walks like a dog: "The cat looks a bit weird. It also walks weird" (Robin, 2026-12-29, Skargard). Begin from pictures of that beast walking, not from the nearest beast you have.
- **The spine bends into the turn and the head goes first.** A beast turned on the spot like a plate looks like a toy.
- **A run is in the back**: it folds and stretches (5 to 15 degrees at chest and hips), the head stays level.
- **An attack is told by a clear shape held still**: the boar lowers its head for 0.75 s; then it goes long and low, through the mark. The wolf bites at 0.53 of its leap.
- **Paws are planted**; four feet to check. A step longer than the leg slides: more steps, shorter.
- **The game plays a gait at its own speed / the speed it was made for.** It looks right from half to twice that; beyond, change the gait (a boar goes over to its run at 2 m a second, not at 3).
- **That speed is read between the poses**, the middle value of how fast a paw goes back while it lies within 1% of the leg's length of its lowest. Read at the nearest pose, a run of 12 poses seemed 3 times too quick: the legs went round 3 times too slowly, paws were dragged, steps left out.
- **"On the ground" is measured by the beast, never in fixed centimetres:** off it above a third of what its own walk lifts the paw. 2 cm was all that a cat lifts.
- **40 poses in a round of a run**: between 12 the foot dips 1 to 3 cm into the ground. `tread.py in.glb out.glb mend only=run` lays a run of few poses out anew: smooth curves, each sole on the ground for as long as it stands, the trunk a little up or down so that every standing leg reaches. Deepest after it 3 mm, measured in the game between the poses.
- **No leg quite straight:** 97 in a hundred of its length at the most, 94 as it lifts. From a straight leg the hock snaps (37 degrees in one pose of 40; 20 after).
- **Legs that whirl want a longer stride, not another speed:** the same run with a shorter stand and a back that bends more is a gallop (a boar's stride 1.6 to 2.5 m, 5 rounds a second to 3.3 at 8 m a second).
- **Play a gait by the length of its stride**, never by how long its clip lasts: the poses say nothing about the speed.
- **It turns no faster than its paws can follow:** a cat 3 radians a second walking, 8 running, and it goes where its nose points, slower by the cosine of what is left to turn. A long body turns slower: half its length times the turning is to stay under its walking speed.
- **Measure it:** `python library/tools/sculpt/tread.py wolf.glb` says order, speed, stride, stand and sinking, and with `out.glb mend` puts them right in a few seconds. In the game, by script, 60 pictures a second: steps taken against steps due, how much of a round a paw stands, how far it slides meanwhile. **Slide alone lies:** the old cat slid 2 mm because its paws hardly stood. Good: all the steps, 45 to 60% standing in a walk, under 3% of the leg's length in the middle of a stand.
- **Ears, tail and ruff come after everything else.** That is most of the life in it.

## Writing a movement

`library/tools/sculpt/moves.py`: a pose says **where things are**, not how joints bend: the hips, how chest and head are turned, where the feet stand, where each hand's grip is and what it points at. Knees and elbows follow by themselves.

1. Find the nearest one in `fight.py`, `people.py`, `beasts.py` and copy it.
2. **Only the poses that matter**: for a blow the ready, the furthest back, the landing, the furthest through, the ready. Get these four right, as pictures, before any between.
3. `python look.py time out.glb name sheet.png n=8 views=side,front hold=R:sword.glb`.
4. Mend times, then the small things that come late.
5. `python measure.py out.glb name`: a foot below the ground, sliding, a loop that jumps.

**Mixamo's** are good for whole-body work (chopping, mining, drawing a bow): Robin downloads, signed in as himself. Take out the travel, cut what is before and after, check the wrists with our tools in them. Ours are better for quick blows, because the time is ours.
**Quaternius' Universal Animation Library 1 and 2** (quaternius.com; free for any use, CC0): the 84 movements of the free parts lie on our own skeleton in `library/models/figures/borrowed.glb` (Robin fetched the files, 2026-12-31). Which are good, their speeds and how to put them on a figure: `library/models/README.md`.
Tried on the hero and the folk: all fit, the walks go round without a jump. Good for a quick concept and for what we have not made (sowing, harvesting, carrying, sitting down, pushing, swimming, punching); for blows and for a game that is kept, ours come first: theirs wind up long (a sword blow 0.4 to 2 s) and **must not make him wait** (rule 8). Their other files, with more movements, cost money: ask Robin.
`lend()` puts any movement of one figure on another with the same bones.

## Judging what cannot be watched

Nobody here sees a film. **Eight moments in a row from the side and from the front, at full size**, show nearly everything:

- in black, is each pose clear? · where is the weight, would he fall over? · do the feet stand on the same marks? · does something move in every part? · is the furthest-back pose really far back? · hands and wrists, large.
- **In the game too, from the player's eye**, in a row of moments: from behind and above half of a pose is hidden, and a clean side view may be nothing from there.
- An even step in pictures: play it by a fixed clock (`--fixed-fps 60`), or the moments lie.
- Then say: "seen in moments, not seen moving", and let Robin feel it.

## Drawn figures and sheets (2D)

- **Parts on pivots with a skeleton**, one drawing for each part and side; not a new drawing for each frame. Knees and elbows by the same reckoning as in 3D.
- **8 to 12 pictures for a walk, 5 to 7 for a blow** with the landing on a picture of its own, held twice as long. The idle at 10 a second, not 1.6 ("hacky", Robin).
- **Eight headings for people, 16 to 32 for beasts and boats that turn slowly.**
- Blow: a smear of one picture between back and through. Hit: one picture white or light, then the pushed pose.
- Squash and stretch, small: 5 to 10 parts in a hundred at a landing or a hit.
- From a model to a sheet: `studios/Art Director/docs/3d-to-sprites.md`.
