# What MrDriver taught: a 3D driving game in real towns (Arthur, GD, 2026-11-05)

MrDriver is Robin's driving game in real Swedish towns (Knivsta and Norrköping) built from OpenStreetMap, for his
brother who loves cars, at `C:\dev\MrDriver\Game Developer`. It began on 2026-11-04. The stack: Vite, Three.js, plain
JavaScript, Vitest; the simulation pure and tested in Node, the view separate; played in the phone's browser as an
installable app (`platforms\phone-3d.md`). In two days it went from free driving to most of a game: jobs, money, a
car dealer and a customizing garage, houses, traffic, sound, a bot that plays it.

Numbered, one paragraph each, with the why. "(Robin, date)" marks his decisions; "mine" the Game Developer's. The
game's own record is its `docs\lessons.md`, `docs\playtests.md` and `docs\state\`.

## The town from the map

1. **A town is a file made once** (Robin, 2026-11-04): Overpass for the roads, buildings, water, parks, barriers,
   shops and addresses; a second source for the ground's heights (Terrain Tiles, AWS Open Data: OpenStreetMap has
   none); one JSON file per town of about 2 km², under 1.5 MB; the raw answers cached so the processing can change
   without the network. Adding a town is one line and one command.

2. **The map data needs cleaning before it is a game.** Buildings traced from aerial photos reach a metre or two into
   the street: push every corner inside a drivable road back to its kerb (MrDriver moved 488 corners in Norrköping). A
   one-way street mapped against its traffic is turned round. A petrol station's canopy is `building=roof`: an open
   slab on posts, never a wall. A traffic light at a junction node stands in the street unless it looks for a spot
   off every road. Every one of these was found by driving, not by reading the data.

3. **"Where you shouldn't drive" is in the data**: barriers (fences, hedges, walls), rails (open at the crossings),
   water (open under bridges), trees and parked cars stop the car (Robin asked for invisible walls, 2026-11-04).

4. **Lay everything on the ground's own triangles**: the ground mesh is two flat triangles a cell; a road read on a
   smooth surface between the grid points sinks 20 cm into a slope and the grass pokes through. One height function
   for the ground, the roads, the car and the props.

5. **Roads are three strips side by side** (pavement, road, pavement) that never overlap, each segment a plain quad,
   the corners filled, all drivable roads at one height. A wide ribbon with mitred corners folds over itself at a
   roundabout (Robin's round 4).

6. **A bridge is a state, not a height**: the car is on a deck only when it drives onto it along its direction and
   stays on it until it leaves the footprint; the deck humps for 4.6 m of clearance over a road; the slope on a deck is
   read along the deck itself (a curved bridge read 4 m behind the car found the ground 8 m down and stopped it).
   Concrete side walls and piers make it read as a bridge.

7. **The roads as a graph** (junctions where the map's ways share a point, a bridge never meeting the street under
   it): A* routes in 2 ms in a town of 1 500 junctions, one-way streets kept, turning round costed. Keep the main
   network (the biggest connected piece): routes, drive-in spots and the "back to the road" lift prefer it, or they
   land on a stub behind a car park with no way out.

## Driving on a phone

8. **Tap the speed, steer with both thumbs** (Robin, 2026-11-04, round 1: "You cant gas and steer at the same
   time"): GAS and BROMS step a cruise speed in notches (0, 15, 30, 50, 70, 90 km/h), BRAKE held stops, two quick taps
   pull the handbrake; the rest of the screen steers by how far from the middle the finger is.

9. **A hill that does not change the speed is not a hill** (Robin, round 2: "too mild"): the cruise gives way on a
   climb and runs on a descent, gravity in full, the relief drawn and felt 1.5 times its real size.

10. **Every extra drag stays under the weakest pull that must beat it**: the grass's drag (5 m/s²) was stronger than
    the reverse (4 m/s²), so a car facing a fence on a lawn was stuck for good. A "Till vägen" button lifts a stuck
    car onto the nearest road of the main network; a young player needs it.

11. **A hit lets go** (Robin, 2026-11-05: "When you hit cars/walls etc you get stuck very easily and its hard to
    move"). The car is two circles, nose and tail, not one in the middle. A glancing hit turns it along the wall and
    it slides on (a car that moves only the way it points loses its speed into a wall it points at); a square hit
    stops it, takes the tapped speed off and flashes BRAKE; one tap backs up, one tap on GAS goes on. The scrape's
    loss is once per push, not every step; the pedals carry through zero, or a slope holds the car. Checked by
    `tools\dev\stuck.mjs`: free within 6 s went from 29 to 40% of hits (7 to 9 taps) to 75 to 87% (under 2 taps).

12. **The camera keeps out of things**: under an open roof it stays under it; a building between the car and the
    camera brings the camera in closer and higher. Pictures from the pane showed the inside of walls before this.

## A game on real places

13. **The places are the map's**: petrol stations, car washes, garages, dealers, estate agents, shops, cafés,
    pharmacies, hotels, the station, each with a drive-in ring on the road at its entrance (stop in it and it opens).
    A town without one the game needs gets a made-up one at a fitting real building, marked as made up. Every ring is
    checked to have room for a car.

14. **Jobs between real addresses** (taxi, groceries, hot food, medicine, a customer's car, street races round
    junction checkpoints) give the town a reason to be learned. Houses for sale are real homes with their address; a
    block of flats sells one flat, or nothing in a town centre is affordable. A real person's own home is never marked
    or sold (assumption 5 of MrDriver's plan, Robin's brother's address); one house on his street is for sale.

15. **Traffic on the graph** on the right-hand lane, keeping its distance, giving way at junctions, stopping for a
    car in its lane (a car's width either side, not 3 m: oncoming cars queued for the player down the middle) and for
    people on a zebra crossing; people on the pavements hop aside from the player's car. Pure and seeded, so tested.

## Testing a game like this

16. **A bot plays it headless** before anyone says a town is done: it takes the board's jobs, drives with a pure
    pursuit test driver, refuels, is paid through the rules, and reports stuck spots, unreachable places and money per
    hour. Its first runs found the buildings in the streets, the grass that held the reverse, the stub lift and the
    balance. A test driver sets its speed from the curve to its aim point (or it orbits a point inside its turning
    circle) and backs up after a few seconds without progress. Its stuck count is partly its own driving: read the
    trail before fixing the town.

17. **A town audit test**: one main network holding nearly all the road (98.5% and 99.2%), the start on a road with
    room, every place and house reachable by road from the start and from the station.

## The felt numbers (MrDriver, 2026-11-05; "pending" until Robin has played them on his phone)

| What | Number | Robin's word |
| --- | --- | --- |
| the car (a 2012 VW Up) | 3.54 by 1.64 m, top 115 km/h, 0 to 50 in about 2.6 s, brake 14 m/s² | his car, 2026-11-04 |
| the notches | 0, 15, 30, 50, 70, 90 km/h; one below backs up at 10; BRAKE held 0.35 s stops | his idea, round 1 |
| the grass | 35% of the top speed, 2 m/s² of drag (under the reverse's 4) | pending |
| the hills | the relief 1.5 times real; a 10% climb takes a quarter off the notch | "too mild" before; pending after |
| a hit | square on (within 37°): stopped, a quarter back, the speed off; glancing: turned along the wall, half the angle a step, the speed along it less 30% of the speed into it; the car two circles of half its width | "you get stuck very easily" before; pending after |
| the handbrake | two taps within 0.3 s; 0.65 s; the turn 1.6 times tighter, the slide up to 50° | pending |
| traffic | 50 km/h on big roads, 40 on streets, 7.5 m apart; 26, 16, 8 cars by quality | pending |
| the rings | 3.2 m; stop under 5 km/h for a third of a second | pending |
| the money | start 1 500 kr; a taxi job about 700 to 1 100 kr; the bot earns 4 300 to 7 000 kr an hour | pending |
| the goals | a first upgrade about 10 min, the first car (38 000 kr) about 2 h, a first home (60 000 to 170 000 kr) a few hours | pending |
| the draw calls | 366, 315, 158 at high, medium, low in Norrköping's centre | (the pane) |
