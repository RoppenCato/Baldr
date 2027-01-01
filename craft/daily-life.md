# People who live there: villages, a town, his own home

How people are kept busy so that a place feels lived in. From Skargard (Godot, 2026-12-31): 55 people in the home villages, some eighty errands, a town with a market. Counted and looked at, **not yet judged by Robin in play**. Where a village stands and how it looks: `level-design.md`. What people say: `story.md`.

## The rules that matter most

1. **An errand, not an idle movement.** A small story in steps: fetch, carry, do, put away. Water is drawn, carried home, poured out. One sees what he is about from 30 m by what he carries, from 10 by what his hands do.
2. **The thing knows how it is used, not the person.** Bench, well, tub, rack, stall each say where one stands or sits, how high the hands go, what is held, how many have room. Furnish a place and it is in use.
3. **Both are plain data.** One table of things, one of errands: who (trade, grown, child, old), when (hour, season, weather), alone or with whom, the steps, what is left behind, how often. A new errand is a new row, no new code.
4. **One runner that knows no village.** It asks its ground for places ("a door", "a bench", "the water's edge") and says: go there, with this in your arms, do that. So the same runner serves the villages, a camp in the woods and the player's own home, where what HE builds is taken into use.
5. **What must hold is five minutes, not a day.** Nobody watches longer. When he comes near, everybody is in the middle of something and half of them are on the way.
6. **They are not in his way.** Never in a doorway, never a crowd round somebody he needs, never two voices at once.

## What makes it live

- **Habits**: three or four fixed things a day for each, so that one comes to know them: the old man on his bench in the first sun. Between them errands by weight, never the same twice running.
- **Two together**: a saw, a board game, a mother and her child, haggling at a stall.
- **Traces**: washing on the line by day and none at night, chips by the block. Small, gone by themselves, in no save.
- **The middle draws.** Spread evenly, the middle of a village stood empty: 2 to 5 people by day. A place weighs more the nearer the middle it lies, and more the fewer there are; now 9 on average in the largest village and never under 4.
- **A market has hours.** Half past nine to two: some come over from the streets round it, stand in threes and talk, eat on their feet. 28 to 33 in sight of its middle, 14 to 19 the rest of the day.
- **Goods that lie out have a keeper by them**, or a cloth over them.
- **Rain does not empty the place**: the washing in at a run, hoods up, handwork under the eaves.
- **They notice him**: eyes and head first while the hands work on, two at the most, one greets. At a drawn blade the children run in. Nothing can hurt a child.
- **Whoever sleeps has something over him**, and a bed somebody lies in is not offered to the player.
- **The name of the one he looks at**, small, from 6 m, with what he is at under it. Gone in a fight.
- **Seldom in the wild**, which is the player's own place: about one meeting in ten minutes, each seen from afar as something small (smoke, a red skirt on a slope), each worth nothing or a little, none an attack.

## What went wrong

| Fault | Rule |
| --- | --- |
| A camp in the woods stood empty while every test of the villages was green. Its people had not been placed when they were sent for a stroll, and strolled at the map's zero point | A person is set down before he is given anything to do |
| One tried for the same spot 194 times in a day | After three tries the place is shut to him for a while, and is not the next one he is offered |
| One waited politely for the player to pass, for as long as the player stood there | He waits a good second, then goes round |
| Two were called to one thing and one of them had gone when the other came | Each step that needs two has its own way out |
| People who moved over to the next street broke everything that found them by their number | Find a person by his name or key, never by his place in a list |
| People walked against a table all day | The ground under a thing that comes and goes is shut to the ways all day, whether it stands there or not |
| A quarter of the town was laid out in one picture: the game stood still for over a second | 2.5 ms a picture as he comes near, the ways on a thread of their own before that |

## What it costs

A body costs, a choice does not: 0.16 to 0.24 ms for one person's pose, 0.01 for all the choosing of a village. Whoever sits or stands some way off gets a new pose every 0.06 s and **glides between, so that he moves in every picture**. People far off who moved in fewer pictures made Robin "a bit nauseous" (2026-12-31).

## Testing it by script

1. **The runner alone**, with no picture: a village of nothing but places, sixty days in some seconds.
2. **Days in each real place**: errands a day for each, the same twice in one view, hands empty for more than 8 s, anybody in a wall, in a bench, in another.
3. **From the middle, hour by hour**: how many are within 25 m. An average over the village hides an empty square.
4. **Every place to be can be come to**, every door gone through both ways.
5. **The player in their way**: he stands still before one from eight sides, and each time the other is past him within some seconds.
6. **Everybody can be spoken to at every hour**, whatever he is at.
7. Then a sheet of pictures, the same eye every seven seconds. Does it read without a word?
