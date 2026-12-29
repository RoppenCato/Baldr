# Driving, and towns made from a map

What only a driving game or a real map teaches (MrDriver). The starter is `starters/driving-3d` (its `MAPS.md` gets a town, its `EXPAND.md` says how each thing below is added). Everything else MrDriver taught is in the other files.

## The town from the map

- **A town is a file made once**: roads, buildings, water, barriers and shops from OpenStreetMap, heights from a second source (OpenStreetMap has none), one JSON of about 2 km² under 1.5 MB. The raw answers are kept, so the making can change without the net.
- **It needs cleaning before it is a game.** Houses traced from the air reach into the street: push every corner back to the kerb. A petrol station's roof is a "building": a slab on posts. A one-way street may be drawn against its traffic. Found by driving, not by reading.
- **The sea is not in it as water**, only as a coastline with the land on its left: fetch wider than the town, chain it, close it along the edge.
- **Everything is laid on the ground's own triangles**, one height function for ground, road, car and props.
- **Roads are three strips side by side**, plain pieces with filled corners, all at one height. A wide ribbon folds over itself at a roundabout.
- **A bridge is a state, not a height**: he is on it from driving onto it until he leaves it; its slope is read along the deck.
- **Roads are a graph; everything asks its largest connected piece**: routes, drive-in places, the lift back to the road.
- **What the map lacks goes in the town's line, not in the code**: its look, the language of its signs, the start, a missing name. A place nobody can find is not invented: ask.
- **A road between two maps is a ring at the edge** that loads the other at its own gate.
- **Nobody's real home is marked, named or sold**, and nothing in the game or its docs tells where somebody lives.
- **A test asks of every town**: one main net with nearly all the road, a start with room, every place reachable.

## Driving

- **Tap the speed, steer with both thumbs** on a phone. On a computer W A S D, gears on Shift, drift on Space, down a gear on Q (Ctrl and W shut a browser's tab).
- **A hit lets go.** The car is two circles, nose and tail. A glancing hit turns it along the wall and it slides on; a square one stops it, takes the set speed off and shows the one press that gets out. Measure "free within six seconds": it went from 29 to 40 % of hits to 75 to 87 %.
- **A hill that does not change the speed is no hill** (Robin: "too mild"): full gravity, relief 1.5 times its real size.
- **The ground changes the drive**: each vehicle has a number for sand and grass; the cap is eased into.
- **A boat is the car with other numbers**: water is its road, shores its walls.
- **Traffic keeps right, keeps its distance, and stops for what stands in its own lane**, a car's width, not three metres. People on the pavement hop aside.
- **Rivals are set by their time, not their skill**: speed scaled so that each drives the course in a share of the par.
- **The bot that drives** sets its speed by the bend to its aim, backs up after some seconds without progress, and its trail is read before the town is blamed.

## Numbers that worked

Most were judged by tests and pictures; Robin's word where it is given.

| What | Number |
| --- | --- |
| a small car | 3.54 by 1.64 m, top 115 km/h, 0 to 50 in about 2.6 s, brake 14 m/s² |
| speed taps | 0, 15, 30, 50, 70, 90 km/h; backwards 10; brake held 0.35 s stops (his idea) |
| gears by key | 30, 50, 70, 100, 140, 190 km/h, then the car's own top (his idea) |
| the stick | a pad 28 % high, 48 % wide; straight within 12 % of the way to its edge, full lock at 85 % ("too big area to steer" with the whole width) |
| grass | 35 % of the top speed, drag 2 m/s²; the reverse pulls 4, and must be the stronger |
| sand | a road car 22 to 31 km/h, drag 3.4 m/s²; a buggy as on grass |
| a wall | square within 37 degrees: stopped, a quarter back; glancing: turned half the angle a step |
| the hand brake | 0.65 s, the turn 1.6 times tighter, the slide up to 50 degrees |
| traffic | 50 km/h on large roads, 40 in streets, 7.5 m apart; 26, 16, 8 cars by quality |
| a drive-in ring | 3.2 m; stop under 5 km/h for a third of a second |
| a large town | built in squares of 600 m; drawn to 760, 560, 400 m; a square 50 to 150 ms to make: spread it |
| budgets | 1.7 million triangles round a point at the highest, 366, 315, 158 drawings; a town file 1.5 MB, a city 6 |
