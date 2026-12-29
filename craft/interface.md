# What lies over the picture: numbers, menus, bags, maps, prompts

What went wrong before: `lessons/screen-and-input.md`. The words themselves: `craft/story.md`. How it is drawn: `craft/art.md`.

## The rules that matter most

1. **The picture is the game; everything over it must earn its place.** Begin with health, what is in the hand, and one prompt. Add when he misses something.
2. **All choices at once, pressed at once**: chips, tiles, icons in sections. Never a row to step through with arrows, never a bare list (Robin, 2026-11-15).
3. **The prompt stands at the thing**, one at a time, for the one the key will take.
4. **He keeps walking.** The bag, the making and the log lie at the sides with the world in the middle; only the map and the Esc menu take the whole screen.
5. **What opens stands there whole in the same frame**, and shuts with the key that opened it, and with Esc.
6. **A tick says "you can make this now"**, nothing else (Robin, 2026-12-28). Grey says why not, in numbers: 3 of 5.
7. **Few words.** An icon with a number beats a line; a line beats a paragraph.
8. **One kind of board, one kind of letter, one accent colour in the whole game.** What is read in a fight is plain; ornament is for what is read in peace.
9. **Two things never share a place**, and one meaning never has two signs.
10. **Subtle guidance**: keys are told of once, when first useful; no checklists, no explaining labels (Robin).

## The numbers that worked

| What | Number |
| --- | --- |
| laid out | as if the window were 900 high, then scaled, 0.7 to 1.3 times; looked at in 3440 x 1440 and 1920 x 1080 |
| letters | 15 at the least of those 900 for what is read; 12 for a count on an icon (mine) |
| prompt appears, leaves | at the reach of the hand (2.6 m), and stays to 3.3, or it flickers at the edge |
| signs over things | placed each frame after the eye, on whole points |
| news at the side | the next one 0.45 s after the last, each 4 s or 0.07 s a letter, the same thing twice is one line with a sum |
| numbers over a struck foe | up 40 points in 0.7 s, gone in the last 0.25 (mine) |
| red edges | under a quarter of his health |
| making | 1 to 1.5 s, the bar in the button; Shift makes five, Ctrl half a stack |
| followed quests at the side | five at most, chosen by him |
| pinned recipes | three |
| a board opens | at once; a slide of 0.12 s at the most |

Draw a board anew only when something in it has changed. Ten boards drawn every frame cost more than the world.

## The parts

**Always there**: health (and breath, only while it is not full), the belt of 6 to 9 with counts, a small map when the land is large. Nothing at the top middle: the big turns are written there.
**The belt**: keys 1 to 9 and the wheel; the last used on one key; what is in the hand is lit.
**The bag** (as in World of Warcraft, Robin, 2026-12-29): low at the right, one main bag, its top row the belt; further bags hang in their own places on the figure's board and open beside it. Left takes, right uses or wears, Shift sends to the other side, dragging works too. New things have a mark until the pointer has been over them.
**A thing's card**: name in its colour, the one number that matters, better or worse than what he wears, then the rest, then what it is for. Read in a second.
**The making**: a flap of the bag's own board, so that he sees what he has. Sections as tiles, what can be made now first. A recipe appears when he first holds what it is mostly made of; never question marks for what he has not found.
**The log**: a list at the left, the page at the right; "Track" puts one at the side of the screen with its count.
**The map**: a fine thing to look at. It shows only where he has been. A place's name when he has been there, the road, his own marks, the ones he follows. The small one shows only what is followed. Whole at once when opened: drawn while he walks, not when he asks.
**Talk**: the face or the figure in the picture, the words low, answers as buttons with keys. Never a wall over the person speaking.
**Settings**, from the first day: loudness of each kind, the mouse, the lens, the keys, how dark the night is, the size of the letters.
**The start screen**: Continue (with a picture and where he was), New, a start in each chapter while it is being made, the arena, the workshop, settings. Every button named after where it leads.

## For a phone

- **What the thumb needs lies in the lowest third**; what the eye needs at the top. Buttons 48 points at the least, 64 to 72 for a fight, 8 apart.
- **The stick begins where the thumb lands**, on the left half; a tap walks there or strikes. Both at once: it is a drag after 10 points, full at 46, dead under 7 (Drok).
- **Skills in a row at the bottom middle**, 72 points, 64 over the edge (Drok; moved there after one hour's play).
- **Few things a screen.** Full shops overwhelmed him: a stall of three or five that changes (Drok, Zite).
- Upright and lying: decide which one, then hold to it. Mind the notch and the bar at the foot (`env(safe-area-inset-*)`).
- Nothing depends on a pointer hovering: a long press shows the card.

## Building it

- **One function a part, given the state and drawing it; a press calls a rule and nothing else.** No rule lives in a button.
- **One table of keys**, read by the prompts, the settings and the help, so a changed key is changed everywhere.
- **One list of what is open**; opening one shuts what cannot stand beside it; Esc shuts the last.
- **Make one page whole before the style is chosen.** Of three styles shown as pictures one was picked and was "awful" the hour all pages wore it (Shooter). Show him one real page in the game.
- Take the game's own stuff: wooden signs in the western, an oak board in the Viking game. No grey glass panels with thin lines; that is what everybody gets by default.
- Colour alone never tells: also a shape or a place.

## Faults we made, and what mended them

| What | Mend |
| --- | --- |
| Editors with rows of arrows to step through a choice | tiles, all in sight, pressed once |
| The map uncovered itself again each time it was opened | it is kept as a picture and only added to |
| Prompts trembled as he walked | placed after the eye, each frame, on whole points |
| The bag had to be shut to see what was missing for a recipe | the making is a flap of the bag |
| Everybody with something to say had a "!" on the map | "?" for what is done, one "!" for a whole village from afar (Robin, 2026-12-29) |
| A menu's button said Continue and went to the start | named after where it leads |

## Testing it by script

1. **Press every button at its place on the screen**, not by its name; ask what lies on top there.
2. **Open every board from every other**, and shut each three ways: its key, Esc, walking off.
3. **The longest word in every slot**, in both sizes of window and on a phone of 360 by 740. Does anything run out of its box?
4. **A full bag, an empty bag, 9999 of a thing, a name of 14 letters.**
5. **A picture of each board** at his size; read every word aloud. What is not needed goes.
6. The time to draw each board while it is open.
