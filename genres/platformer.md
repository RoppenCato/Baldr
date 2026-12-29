# Platformer, or any game from the side

Run, jump, and a stage that asks for it. Robin's own is FapleGlory (a side view with a grind: beasts, levels, coins); what he has felt there is marked (felt). The rest is a first setting, or mine from general knowledge.

## Its heart

**The jump.** It is the only verb used every second, so it is made first and alone, in an empty grey stage. When it is right, he jumps when he need not.
Two families: **the stage** (get to the end; each metre laid by hand) and **the hunting ground** (stay, fell, collect; platforms are places to stand). Say which before anything is drawn.

## The smallest loop, built first

One stage of about two screens' width: ground, three rows of platforms, one gap, one beast that walks, one that hops, coins, a door. Two minutes.

**Good means**: he never says "I pressed it". Then he runs it again to be faster.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | Run, jump, land, in grey | with the kept press, the edge's grace and the hanging foot from the first day |
| 2 | Platforms one goes up through, and drops down from | down and jump |
| 3 | The eye | no lead |
| 4 | One beast to jump over or strike | |
| 5 | One new move (a double jump, a wall, a rope), and a stage that teaches it | |
| 6 | The look: far, middle and near strips; the ground he stands on plainest | a still can be read at a glance |
| 7 | Ten stages of one idea each; or five hunting grounds by level | |
| 8 | A boss who uses the platforms | |

## Starting numbers

A picture of 400 by 250 units, 3 points to a unit; a man of 22 by 9.

| What | Number | Word |
| --- | --- | --- |
| run | 90 a second, full within 0.07 s | felt: "works well" |
| jump, pull, fastest fall | 230, 720, 420: 36.7 high (1.7 of him), 0.62 s | felt: "better" (32 did not reach the rows) |
| rows over the ground | 34, 66, 98: one jump less 3 | with it |
| press kept, edge's grace, feet over the edge | 0.12 s, 0.10 s, 4 (half the feet) | he asked for them, not played since |
| the eye | 0.08 s behind, **no lead** | felt: "disorienting" with one |
| bumping into a beast | 5 of his health, back 70 and up 90, a second untouchable | felt: "works well" |
| background strips move | 0.04, 0.15, 0.35, 0.7, 1.0, 1.3 of the eye's way | felt: "looks great" |
| whip; gun | 20 long, 6 to 10, every 0.35 s; 220 far, 9 to 14, flies 420, six rounds, one back each 1.2 s | not felt |
| gaps on the main way | at most 70 percent of the farthest jump, 90 on side ways | mine |
| a short press | cuts the rise to 0.45 | mine |
| a stage | 60 to 120 s when known; a save each 20 s; after a fall he runs again within a second | mine |

**For a hunting ground**: a first beast of 24 health against 6 to 10 a blow, walking 34 a second and pausing 0.4 to 0.6 s; levels at 15, 34, 57, 92, 135 xp (not felt). The rest: `old-school-rpg.md`, which holds from the side as well.

## Laying a stage

1. **One idea a stage**, in four steps: safe, with a risk, turned round, mixed with the last one.
2. **He sees where he will land before he jumps.** No leap into the dark but where coins show the arc.
3. **Coins draw the best line.** The brave line is above.
4. **What hurts looks sharp or red; what carries has a light upper edge.** The same everywhere. In a town or a ship, where solid and far look alike: dark lines and detail only on what one stands on, one pale line along its top, all behind it paler and without lines. By night: `craft/light.md`, "In 2D".
5. **Up is slower than down**: end high, go home fast.
6. **Slopes, moving floors, ropes: one at a time**, each tried by the script below. (No rope has been made by us.)

## Taking from Baldr

**`starters/side-scroller/`**: this handling, levels as data with a check that the end can be reached, strips, a figure on a rig, a bot. For an idea within the hour: the jumping way of `starters/small-2d/`. Figures: `craft/art.md`, `craft/animation.md`.

## What goes wrong

| What | Mend |
| --- | --- |
| The jump did not reach the platforms, and the test had passed | the test compares the jump with every gap of every stage, not with a typed number |
| "jumping again straight after landing on platform doesnt feel 100% smooth" (Robin) | the kept press |
| "jumping from an edge feel like you're missing the edge" (Robin) | the grace |
| Falling through a platform, or snapping up onto it | he stands on the first one whose top his feet crossed on the way down in this step |
| A shot from the shoulder passed over a small beetle | small beasts have a taller body for shots than they show |
| A fast shot jumped over its target | the whole way flown in the step is tested |
| The picture is larger than the body | the body is a box in data; draw it over the picture while working |
| Thumbs on the picture | the buttons in the lowest quarter, the stage above them |
| Pretty strips hide what is solid | the middle one has the strongest contrast, the far ones are paler |
| The figure was drawn before setting and hero were settled, and made again | ask first |

## Three ways to make it one's own

1. **The stage is a page**: he runs over a written letter, the words are the platforms, and it changes as it is read.
2. **He cannot jump**: he throws the hat, and is where it lands.
3. **Two at once**: the living one runs above, his shadow below, with one set of keys.

## Testing it

- **A walker with the real rules tries every jump** from each platform to each next one, with a hand's delay of 0.1 s. List what cannot be done, and what can be done in one frame only.
- **30, 60 and 144 steps**: the same height within a hundredth.
- **Landing from above only**: from below, from the edge, from the side.
- **A record of keys** for each stage, played again after every change: does it still arrive?
- **By eye**: each stage as one long picture. Is the main way seen in it?
- **By hand**: ten times the same gap. How many of ten?

## To ask him

1. A stage to finish, or a ground to stay on? 2. The one move that is ours? 3. A computer's keys or a thumb? 4. One hit and back, or a bar of health?
