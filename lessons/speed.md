# Mistakes: slow, uneven, too heavy

The rule first, then what happened (the game). How it is measured: `testing/looking.md`.

## Before anything is changed

- **Slow is measured on the device where it is slow.** "very laggy on pc" (Robin, 2026-12-01) was answered with a guess and came back ten days later. The game made a picture in 4 ms; it was slow only where the browser drew without the graphics card, or something else had the computer (MrDriver). When the game is fast there, measure the browser, then the computer.
- **The game says what it is drawn with**: the card by name and the script's speed, on the start screen and in the log. A browser open for sixteen days had lost the card; a fresh window ran at 107 to 141 pictures a second (Skargard).
- **A number suddenly several times worse is first a question about the computer.** Twelve hidden test browsers were left running and the sound was blamed (MrDriver). Another game on the same card took this one to 25 to 40 a second (Skargard).
- **Old and new are measured in turn, several times, in the same place.** On a shared card a number by itself says nothing.
- **Count what a picture costs by name before cutting.** The guess was palms and roofs; it was 300 signs, each a drawing of its own (MrDriver).
- **Pictures a second hide the hitch.** Keep the slowest frames, with what the game was doing in them.

## Uneven

- **A game that steps 60 times a second is drawn between its last two steps**, the eye too. On screens of 90 to 144 pictures all he watched stood still and jumped (MrDriver: "a bit shaky", Robin, 2026-11-20; and again on the computer). Try 50, 60, 90, 120 and 144.
- **A watch that lowers the quality goes by the clock, never stops, and keeps only what it finds at the start.** Counted in pictures, it waited over a minute on the slowest device, and its log, cut at a tenth of a second, wrote 10 a second where there were two (MrDriver: `starters/driving-3d/src/view/quality.js`).
- **Coarser helps only when the drawing is what is slow.** Try it, measure, take it back when it gave nothing (MrDriver).
- **Making is spread over frames or done by a worker**: a square of town cost 50 to 150 ms at once (MrDriver), the autosave's look at the ground 120 ms every ten seconds (Survival).

## Too much

- **Nothing asks every thing in the world each frame, and nothing asks everything for each thing.** Each house asked every bed for each person: with 625 rooms and 499 beds that was 2.5 of the 6.3 seconds a city took to load (Skargard). Ask a grid; ask once and keep the answer.
- **What is far off thinks seldom**: people behind the eye, the third row of a fight, doors nobody is near (Skargard).
- **Many of one kind are one drawing** (instances), also people: 40 figures of 20 parts would have been 800 (MrDriver).
- **A place ten times the size is made in squares round the eye and let go behind it** (MrDriver: 6.2 million triangles and 1.3 GB at once). Everything that picked "a random street" must then pick a near one.
- **What stands by the hundred thousand is not kept but found from its square's number** (MrDriver: 245,000 mangroves in no file).
- **One huge area gets a grid of its own**: the sea was one shape of 3,000 corners, asked by every tree (MrDriver).
- **What follows the eye as one shape with endless bounds is never left out.** Grass placed by its shader, one shape right round him: the card went through five million triangles in every picture, also when he looked straight up (Skargard). Deal it into tiles: `craft/look-of-the-world.md`, "Grass and small things".
- **Each lamp with a shadow draws all it shines on again, six times.** A village as one mesh of 687,000 points cost 25 ms, house by house 8 (Skargard).

## Heavy

- **Memory counts in open pictures, not in files.** 22 MB of sheets were 1.5 GB in the browser (Survival). A budget for each model, four headings for small things, trimmed frames, loaded when wanted, warmed before shown.
- **A budget that needs code gets a line in the plan the day it is written.** "48 MB by place" was never built; the game loaded 62 at the start (Drok).
- **Within a twentieth of a budget, the split comes before the next feature** (MrDriver crept over it three kilobytes at a time).
- **What only one place needs, that place fetches** (Shooter, from the second level on).
- **Coming and going leaves things behind.** Each load left a whole village, 5 to 6 MB (Skargard). Go in and out 80 times and count nodes and memory.

## In a 2D page

- **A store of made pictures is larger than the largest crowd needs in one round**, or it empties itself every round: thirty figures needed 960, it held 700 (Survival).
- **What is out of sight is judged by its whole box, not by the point it stands on.** A castle's shadow, one large picture on the ground, vanished (Survival).
- **Never read the canvas back in the loop, no `filter`, no pattern made from a picture**: each drops the browser to slow drawing or costs a pass of the whole canvas. Blur once into a kept picture (Survival).
- **A picture from disk may not be read on `file://`**: the whole frame died and only the ground was seen (Survival). One guarded function for reading points, with a way out.
