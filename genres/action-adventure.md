# Action adventure

A hero with a blade and a few tools goes through a world of places, each with its own trouble, and comes out able to do more. Seen from behind or from above. We have built its parts (fighting, caves, bosses, quests in Skargard; levels in the shooter), not a whole one:
the order and the shape below are mine.

## Its heart

**"I could not get up there; now I can."** A tool or a move opens places he has already seen, and each place is a question whose answer he finds himself.
Three things in turn, never the same twice in a row: **a fight, a riddle of the place, a view.**

## The smallest loop, built first

One small ruin of five rooms round a court: a door out of reach, a fight, a tool (a hook, a bomb, a lantern) in a room that teaches it by itself, two uses of it in the next room, the door out of reach now reached, one foe of a new size behind it. Ten minutes.

**Good means**: he says "ah" at the door before anybody tells him. And he uses the tool in the fight without being told that he can.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | Moving and climbing about an empty grey court | it is fun with nothing in it |
| 2 | One foe, blows, guard, dodge | `craft/fighting.md`, its tests |
| 3 | The tool, with three uses: a way, a weapon, a riddle | none of the three was an afterthought |
| 4 | The five rooms in grey | someone who knows nothing gets through |
| 5 | Its boss, whose weak side is the tool | one sentence tells the trick |
| 6 | Light, stuff and sound for this one place | a picture of it is known at once |
| 7 | The land round it, with two things out of reach in sight | he marks them on the map |
| 8 | The second place, the second tool; then a room that needs both | |
| 9 | People, a thread | `craft/story.md` |

## Starting numbers

| What | Number |
| --- | --- |
| run, jump, dodge | `craft/movement-and-physics.md`; run 5 m/s and the jump as in Skargard |
| health | 6 hearts of two halves, or 100; an ordinary blow one half of a heart, a boss a whole one |
| ordinary foe | 3 to 4 blows, 2 kinds in a room, 2 to 4 at a time |
| a room | 30 to 90 s; a riddle that takes longer than 3 minutes gives a hint by itself, once |
| a place (dungeon) | 5 to 9 rooms, 20 to 40 minutes, one tool, one boss of 90 s to 3 minutes |
| between two places | 3 to 6 minutes, with two small finds on the way |
| finds off the way | one in each second room; a quarter of them needs a later tool |
| tools in a whole game | 5 to 7; each used in every place after its own |
| falling into a pit | back at its edge, half a heart |
| save | at each door of a place; falls cost the room, never the place |

## How to make a riddle of a place

1. **Teach** it where nothing can go wrong and there is only one thing to try. 2. **Use** it once with something small in the way. 3. **Turn** it: the same tool, a new way of seeing. 4. **Mix** it with a fight or an older tool.
- All that belongs to a riddle is seen from one spot. What can be moved looks alike in the whole game.
- An answer is heard: a click, a stone that settles, a light. Never only seen behind his back.
- He can always begin again: a lever that sets the room back.
- **Locks**: shut each one, open all the others, and ask whether the rest of the place can still be done (`craft/level-design.md`; three of the shooter's could be walked round).

## What carries it

- **The view first**: from the door of each place its end can be seen, high and lit.
- **Loops**: the way back is a door that opens from the inside, a ladder kicked down. Never the same corridor twice.
- **One feeling a place**: heat, wind, wet, silence. It has its own light, its own floor under his feet, its own song.
- **The boss is the place's last riddle**, told with body, sound and sight (`craft/foes.md`).
- **The map is drawn as he goes**, with what he saw and could not reach.
- Never a film where a door that opens would do.

## Taking from Baldr

`starters/godot-3d/` or `starters/web-3d/`; from above `starters/browser-2.5d/`. Locks, parts, saves and the mark that shows the way: `craft/level-design.md`. `library/sounds/survival/` and `western/` for blows, doors, places. For a page of the idea: `concepts/examples/white-pass.json` as a form.

## What goes wrong

| What | Mend |
| --- | --- |
| A tool that opens only its own doors | three uses, or it is a key with a picture |
| He does not see that something can be done here | one sign for "the tool works on this", used everywhere |
| Fights are a toll between riddles | the place changes the fight: a ledge, water, dark |
| The camera in small rooms | rooms 6 by 8 m at the least, no low beams (`craft/camera.md`) |
| Lost after a week away | the last wish in one sentence at the start, the map with his marks |
| The first place is the best because it had the most time | build the third one second |

## Three ways to make it one's own

1. **The tool is a companion**: a hound, a ghost, a child. It is sent, called and trusted; it can refuse.
2. **One place that changes**: a single great house, and each tool changes the hour of the day in it.
3. **Nothing is killed**: foes are freed, put to sleep, led home; the boss is a great beast with a thorn.

## Testing it

- **A walker with a list of tools**: which rooms can be reached with none, with the first, with the first two? Compare with what is meant.
- **Each riddle begun badly**: every movable thing pushed into every corner. Can he still win or set it back?
- **The boss by a hand** that steps aside never, a third, two thirds (`craft/fighting.md`).
- **By eye**: from each door, is the next thing in sight? Then someone who has not seen it plays, and nobody speaks.

## To ask him

1. Which two games of the kind, and what in them: the fights, the riddles or the world? 2. The first tool? 3. Places one after another, or an open land with places in it? 4. How hard may a fight be before it is in the way?
