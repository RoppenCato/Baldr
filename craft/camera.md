# The camera

The eye is the thing he touches most and notices only when it is wrong. "I also dont like how the camera takes a life on its own when chopping and mining. Its weird and immersion breaking" (Robin, 2026-12-28).

## The rules that matter most

1. **It never turns by itself.** Not in a fight, not at work, not to help. It may step aside, come nearer, go back. Only in a talk, or when something is shown to him, does it turn, softly, and it gives the view back.
2. **No shake, ever** (Robin). A blow brings the eye a little nearer once, and it glides back (`fighting.md`).
3. **It follows him without lag to the side and in depth**, and softly in height.
4. **In fast, out slowly, never faster than 22 m/s, always sliding.** It is never placed.
5. **The mouse is his hand**: no easing, no acceleration, the same in every frame.
6. **He is not in the way of what he looks at**: a foe close by, a thing being built, an aim.
7. **Whatever lies between it and him melts or is stepped over**, and nothing else does.

## The numbers, seen from behind (Skargard)

| What | Number |
| --- | --- |
| the mouse | 0.0032 radians a dot; a slider |
| turns round | a point 1.62 m over his feet |
| distance | **5.9 m**; the wheel changes it |
| the lens | **54° high** (it was 62: things far off looked small); a slider from 45 to 90; the drawn bow 9° less |
| up and down | from -60° to 83°, begins at 9° downward |
| height follows | what is left shrinks 11 times a second on the ground, 24 in the air, 5 swimming, 3.2 seated |
| distance follows | 18 in, 9 out |
| sideways step | 0.72 m building or aiming, 1.15 m with a foe within 7 m (gives it back at 9) |
| nearer | aiming a bow 2.9 m, over the sights 3.9, in a talk 3.5, in a cave 4.3, bent in a crack 2.1 |
| keeps off | walls 0.24 m and more, the ground 0.55, the waves 0.38 |

For a field with camps of beasts, or with many round him: 7.5 m and a little higher (a first setting, not tried). A vehicle: `starters/driving-3d/src/view/chase.js`; a small one nearer, a large one farther.

## What stands in its way

The simplest ray from him to the eye jumps: free, free, wall. The eye leapt 4.5 m in one frame at a house's corner; "it like "lags" but its not laggy" (Robin). What mended it:

- **A ring of feelers**: how far one could stand back in each of 48 directions round him, a few asked anew each frame.
- **It looks nine directions to each side of its own**, and lets each say "at so many degrees from me there is a wall at 2 m": the distance allowed there is 2 m plus 5 m for each radian between. So it comes in *before* the corner, a little at a time.
- **A thin post alone does not pull it in.** A short way between two long ones is a post.
- **Something at his back**: the eye goes beside him and up, 1.2 to 2.6 m off, the lens 8° wider, and he melts when it comes within 0.55 m.
- **Looking steeply up**: down the slope of his back and into his own eyes.

On a small budget, in this order: the ray with a thickness of 0.24 m; in at 18 and out at 9; the post rule; then the ring.

## Through his own eyes (Shooter)

- The width of view 95° on a screen of 16 to 9; 0.0022 radians a dot.
- **Feel and aim are two things**: a shot lifts the picture (six-shooter 1.6°, coach gun 3.6, both barrels 5.7; back within 0.25 s) and leaves the aim where it was. 0.8° was not noticed.
- Sights: the lens to 0.52 of its width in 0.16 s, half the speed on foot; a scope 0.22 in 0.30 s.
- No swaying head by default; a slider.

## From the side, and from above

- **From the side**: no lead. The eye that ran ahead of him by his own speed swung back at every stop and was "disorienting" (Robin, 2026-11-04). A soft follow, 0.08 s behind; a stage one screen high does not move up and down (FapleGlory).
- **From above at a slant**: 14 times a second for the phone (Drok). Bars and names are placed *after* the camera, on whole dots, or they tremble beside what they belong to.
- **What covers the bottom of the screen moves the eye**: with a board of buttons over a third of it, he stands in the middle of what is left (Zite).

## Showing something

A new water, a boss, a gate that opens: two seconds, a slow glide, he may break it off by moving. In a talk the eye goes to the side that is free, 3.5 m off, and looks past his shoulder. No film in which he cannot do anything longer than it takes to read one line.

## Pictures for ourselves

The same eye at a given place, at a given hour, by a line of script: `x, y, z, yaw, pitch`. Every judgement of the look starts from his own camera at his size, not from a free one (`testing/looking.md`).

## Faults we made, and what mended them

`lessons/3d.md` has the list (thick walls, rooms, trembling). Build it once with the table above, then try it in this order: along a house, round its corner, in at the door, in a corner with the back to it, among trees, on a stair, under water's edge, steeply up and down.

## Testing it by script

1. **The largest jump of the eye in one frame** while he walks round every house, twice, at two speeds: under 0.35 m, and the turning exactly the mouse's.
2. **Is it inside something?** At each step ask the world at the eye's place; count.
3. **Is he hidden?** A line from the eye to his chest; longer than 0.3 s is a fault.
4. **With the mouse still nothing turns**: play a fight, a felled tree and a mined stone without touching it; yaw and pitch are the same after as before.
5. Then full-size pictures at the ten worst places the script found.
