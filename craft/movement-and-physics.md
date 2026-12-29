# Moving: running, jumping, water, slopes, falling, flying, driving

None of this needs an engine's physics: a body is a circle with a height, the world is a height and a list of shapes, and all of it is a few hundred lines that can be tested without a picture. How the body looks as it moves:
`animation.md`. The eye that follows: `camera.md`.

## The rules that matter most

1. **Where he is obeys the key at once; only how he looks is eased.** Full speed in the first step, a dead stop in the last. His turning, his lean and his legs follow softly. That is what "smooth and snappy as in World of Warcraft" is made of.
2. **He goes where the eye looks**, and strafes without turning the eye.
3. **Movement wins over any animation.** A key pressed during a gesture moves him (Zite2).
4. **A fixed step for the rules, and the picture drawn between two steps.** Without the second half a fast screen trembles.
5. **Never more than 12 cm in one go** when something can stand in the way: split the step.
6. **Slide, never stick.** What runs into a wall keeps the speed along it.
7. **What looks solid can be stood on; what looks low enough can be jumped; what looks open can be walked through.** "Like theres an invicible wall" (Robin, 2026-12-29).
8. **Every pull has a push that beats it**: drag under the weakest engine, a slope under the slowest walk, a jump out of every pit.
9. **He is judged over a whole pace, not a hand's breadth**, on slopes and steps.

## The numbers of a man (metres, seconds)

| What | Skargard, from behind | The shooter, through his eyes |
| --- | --- | --- |
| walk, run, sprint | 1.6, **4.4**, **6.8** | crouched 2.6, 5.4, 7.4 (forward only) |
| back, sneaking, guard up, drawing a heavy blow | 3.0, 1.6, 2.2, 3.3 | |
| jump: speed up, pull down | 7.0, 17.6: **1.39 m high, 0.80 s** | 6.5, 20: 1.05 m, 0.65 s |
| dodge | 11.5, for 0.34 s, easing to 38 % | |
| swim | 2.9 | 2.3 |
| body: half its width, height | 0.32, 1.8 | about the same; eye at 1.65 |
| turning of the body | the rest of the turn shrinks 15 times a second; facing a foe 22; during a blow 34 | he turns with the mouse |

- It was 6.1 and 8.4 at first: "It felt like i was running way too fast overall" (Robin, 2026-12-28). All beasts were slowed as much, so the chase stayed the same. The jump he calls "nice, smooth and snappy".
- **Run speed sets the size of the world**: change it, and every distance is another distance.
- Easing that does not care about the frame rate: `a + (b - a) * exp(-k * dt)` for what is left. Never `a += (b - a) * 0.1`.
- The jump keeps the direction it began with; from standing it may be steered a little (0.45 of the run). In the air the body lives: arms, legs, a look down.

### From the side

A screen of 400 by 250 units, a man of 22 by 9 (FapleGlory).

| What | Number | Word |
| --- | --- | --- |
| run, how fast he gets there | 90 a second, 1 400 a second² | "works well" (Robin, 2026-11-04) |
| jump up, pull, top speed falling | 230, 720, 420: 36.7 high (1.7 men), 0.62 s | raised from 215, he could not reach the platforms |
| rows of platforms | 34 apart: a jump less 3 | "better" |
| a press kept before landing | 0.12 s | asked for by "jumping again straight after landing ... doesnt feel 100% smooth" |
| a jump still given after the edge | 0.10 s | "jumping from an edge feel like you're missing the edge" |
| feet may hang over an edge | half their width | |

He asked for the last three; they were built and he has not played them since. Also from the first day: down and jump drops him through a ledge he can come up through (Zite2, not felt by Robin).

**These from the first day in any game with a jump.** In a game from behind they are kinder still, for nobody sees his own feet. (Skargard's hero has none of the edge's grace; put it in.)

## The world he moves in

Ask the world five things: `height(x, z)`, `normal`, `water` (its level or none), `push(at, radius)` (out of what stands there), `clear(from, to)`. Everything that moves asks the same five.

**Out of walls without an engine** (`push`): the near shapes from a grid of 4 m cells, each a circle or a line with a thickness and a height from and to.
1. Split the step in parts of 12 cm at most. 2. For each shape that he is inside: move him out along the shortest way, by just as much. 3. Three passes, so that a corner between two walls is settled. 4. What lies under his feet less 35 cm, or over his head, is not in the way.

What is left of his step is the slide along the wall; nothing more is needed. In a world of boxes with straight sides the shooter moves one axis at a time and steps up onto what is no higher than 0.4 m.

**The ground**
- On it he sticks to it: going down a slope or a step he does not fly. He leaves it when it drops more than about 0.55 m within a step.
- **Slopes**: uphill he slows from a rise of 0.85 (40°) on, to 62 percent at 1.45 (55°). Steeper stops him, and he slides along its foot. Measured over 0.8 m, a whole pace: asked at every hand's breadth, one uneven stone stopped him dead
  ("The hero has troubles walking up/down hill sometimes", Robin).
- **Steps**: under 0.35 m he walks up, and only the drawn height glides (28 times a second, never more than 0.35 m behind).
- **Fences** up to a jump's height can be jumped, great walls cannot; and in the shooter he heaves himself over anything to 1.45 m, because every fence had stood 5 cm over his jump ("i couldnt jump fences to reach lower areas", Robin, 2026-12-28).
- **On top of things**: a rock, a cart, a boat has a top of its own, a height within its outline. Steeper than 55° he slides off, 2.6 m/s.
- **His legs show what he means to do.** Blocked for longer than 0.12 s he stands; he does not run on the spot.

**Water**
- To the knee it slows nothing; from 0.35 m on, up to half. Deeper than 1.22 m he swims, until it is under 0.90: two limits, or he stands and swims in turns at the edge.
- He floats on a soft spring (44, damped 7.5), his feet 1.18 m under the surface, and rises with the waves. He can jump out (4.2 m/s) and climb a net or ladder (0.8 m/s).
- A lake that looks deep is deep. "i just walk in it" (Robin). Every shore has a way out within sight.

**Being thrown**: a push of so many m/s that dies away by `exp(-7 dt)`, added to his step and stopped by walls like it.

## The step and the picture

```
gather += min(dt, 0.1)
while gather >= STEP: before = now; now = step(now, STEP); gather -= STEP
draw(mix(before, now, gather / STEP))
```
- 60 steps a second for people, 120 for cars. Never a step as long as the frame when bodies can pass through walls.
- **Draw between the steps** at any other rate than the step's: at 144 pictures a second a car stood still in most of them and jumped in the rest (MrDriver). The eye is drawn between steps like him.
- **Test at 50, 60, 90, 120 and 144**, and measure how evenly he moves over a minute, not over one step.
- In Godot the way that shook least in Skargard was one `step(dt)` a frame for hero, eye and world together with parts of 12 cm inside, and the engine's own `physics_interpolation` off. Then everything that eases is written with `exp`, or it runs differently at another rate.
- **A time in the rules is never an exact number of steps**: 0.44 s, not 0.45. A sum of sixtieths runs out a step late now and then (Shooter).

## What flies

- Move it by its speed, bend it by its own pull (an arrow 4 m/s², a stone 17.6), and **test the whole line flown in the step**, against the bodies first, then the world.
- It leaves from the hand and goes to where the eye's line meets the world.
- What sticks, sticks to the thing it struck, and moves with it.
- The slowest that still feels sharp: an arrow 66 m/s, a spear 27, an axe 20, a fire bolt about 20 (the last not tried).

## Bodies that fall

A fall that is never the same twice, for men and beasts (`Fall` in Skargard, about 0.12 ms a body):
1. Joints with weight, held together by the bones' lengths: steps of 1/120 s, the lengths set right seven times in each.
2. The speed he ran with, and the blow's push, go in at the start. **For half a second the muscles still pull toward the movement of dying, then let go.** That half second is why it does not look like a sack.
3. Each joint asks the world for its height and its walls, and rubs along the ground.
4. Asleep after five seconds at most. Far away or unseen: the movement alone.
5. What was in the hand falls out of it by itself.
Heavier foes fall slower. Bodies lie on; men 14 s, beasts minutes when they can be used.

## Cars

`starters/driving-3d/` has a whole car in one table (`src/sim/car.js`). Its ways, and the numbers they began from:

| What | How | Number |
| --- | --- | --- |
| speed | pull, brake, drag, rolling | 8 and 14 m/s², 18 % a second, 0.5 m/s² |
| turning | a bicycle: speed / length between the wheels × tan(wheel) | wheel 31° standing, 9° at top speed, full lock in 1/6 s |
| the tail | a slide that grows with turning at speed, and is pulled back | at most 20°; pulled back 4 times a second |
| hills | the full pull of the earth, the land 1.5 times as steep as true | "too mild" before (Robin) |
| off the road | a third of the top speed, drag 2 | under the reverse's 4, or he never gets off the lawn |
| a hit | two circles, nose and tail. Square on (within 37°): stop, a quarter back. Glancing: turned along the wall, 30 % of what went into it lost | free within 6 s in 3 of 4 hits, before in 1 of 3 |

- A car is judged by what happens **after** a hit. "When you hit cars/walls etc you get stuck very easily" (Robin, 2026-11-05).
- A speed that crosses zero carries the rest of its step over, or a slope holds the car.
- A button that lifts him back onto the road.

## Boats

- The boat goes the way it points, slowly turned: speed 4.6 m/s for a rowing boat to 14 for a great sail. Each kind has its own turn, way and heel.
- **Wind is a gift**: with it faster, half into it slower, never stopped.
- Nine points along the keel are asked for the ground and the piers. Aground he poles off by himself, slowly; nobody is ever stuck.
- She rides the same waves that are drawn, and lies where he left her. No numbers of a boat have been felt by hand yet.
- Beasts that hunt him leave when he boards (Skargard).

## Faults we made, and what mended them

| What | Mend |
| --- | --- |
| Too fast, and everything seemed small | 4.4 instead of 6.1 |
| Stopped by nothing on a slope | the slope over a whole pace |
| The jump missed the platforms by 14 units; the test had compared it with a typed number | a test compares the two sides of a rule: the jump with every gap |
| A run into a wall lost all speed | slide; for a car also turn |
| He stood in the air beside a rock, or in it | the top as an outline with a height, not a box |
| Walking up a stair shook the picture | the drawn height glides, the true one does not |
| Tap to walk went straight into the fence (Drok) | a way-finder (`foes.md`), also for the player |

More in `lessons/world-and-levels.md` and `lessons/driving-and-real-towns.md`.

## Testing it by script

1. **Run, sprint, jump, dodge**: metres in a second, top of the jump, time in the air, against the table. At 30, 60 and 144 steps: the same within a hundredth.
2. **Every gap and ledge** the level promises, against the jump. Every door, both ways.
3. **The wanderer**: from 200 places he runs, turns and jumps by luck for a minute each. Whoever has not moved 3 m in 10 s is written down with place and time.
4. **Uphill, along, down** on every kind of slope: no step backward, no stop.
5. **In at one side of the water, out at the other**, everywhere a shore looks like one.
6. **Evenness**: the difference between two pictures' ways, over a minute at 144; its largest value beside its middle one.
7. A hundred falls: no joint under the ground, none awake after five seconds.
