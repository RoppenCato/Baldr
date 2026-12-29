# Choosing a look and holding to it

For the first picture of a game, for a picture that is not good yet, for telling somebody else how it shall look. What went wrong before: `lessons/art-and-sound.md`.
Then `light.md` (where most of the beauty is), `models.md`, `look-of-the-world.md`.

## The rules that matter most

1. **Three stills before anything moves.** Truly different ones, made in the engine the game will run in, at the player's size. Robin picks; measure why the picked one works and write it down as rules.
2. **One colour key a scene, with one hot accent.** The meadow is green and gold and one red cloak. Two hot things fight.
3. **Values before colours.** Squint, or take the colour away: the hero must still stand out. A tunic with a lightness of 98 on ground of 95 was lost, whatever its hue (Skargard).
4. **Shadows are cooler and bluer than the light, never the same hue made darker.** Sun warm, shade cool: this alone lifts a flat picture.
5. **Known in black.** Fill every figure, beast and weapon with black: if two look alike, change the outline, not the paint.
6. **Judge at the player's own size**: 3440 by 1440 for Robin's screen, 412 by 915 for the phone, or a crop at full size. A small tile hides every fault.
7. **Change how a thing is built when he says "redo", not its colours** (Robin, 2026-10-07).
8. **When something is dull it is nearly always**, in this order: the light is flat, everything has the same value, the ground is one colour, nothing overlaps, nothing moves.

## Finding the look, step by step

1. **Words first, one line:** what it feels like, its colours, its light, its line. "A Viking-age Scandinavia drawn in ink and painted in watercolour" held a whole game together (Skargard).
2. **Two or three sources, taken apart.** Say what is taken from each: the line of one, the light of another, the materials of a third. A style is a set of rules (how thick, how dark, how many colours), so write the rules and leave the pictures.
3. **The three stills:** one real place of the game, with the hero, one foe, one house or thing, ground and sky. The same place three times, so that only the look differs.
4. **After the pick, a page of numbers** in the game's `docs/`: the palette with codes, line, grain, light at noon, dusk and night, what is never done. Everybody who draws reads that page.
5. **One finished corner of the world** to that page, then the rest. Something new is laid beside it and must belong.

**Three ways that worked, to start from:**

| Look | What makes it | Good for | Game |
| --- | --- | --- | --- |
| painted corners, soft shaped light | colour in the corners of the models, no textures, our own light in the shader, soft mist, a faint grain | big worlds, one maker, any size of screen | Skargard in 3D |
| ink and wash | warm brown-black line heavy on the shadow side, muted fills with grain, a few flat steps of light | 2D from above or the side | Skargard in 2D |
| real, simplified | real proportions, few details, strong low sun, four steps in the light, mist in the sky's colour | towns, guns, cars | the shooter, MrDriver |

## Colour that holds

- **Pick by eye from a real thing, never by formula.** Colours reckoned by turning a hue went grey (Skargard).
- **An earth-and-bone palette with a few clear dyes** looks rich because the dyes are rare: woad `3f6d8a`, madder `8c3a2c`, weld `c39a3e`, moss `6f7f44`, walnut `7a6a55`, linen `c9b48c`.
- **No pure black and no pure white.** Darkest `231a16`, lightest a warm cream. White is kept for glints.
- **Three values for each stuff:** its middle, a shade cooler and darker, a light warmer and paler; on cloth, wood, stone, skin alike.
- **Red belongs to danger, blood and one or two chosen things**; a game where blood was the only red never needed more (the shooter). A gold that means "worth taking" is used for nothing else.
- **Real light in the engine changes all of it.** Colours are chosen darker and duller than they shall look, then judged in the game (`light.md`).

## Line, grain, detail

- **A line is dark warm brown, never black**, thicker on the shadow side and under things, thin towards the light, and it wobbles a little. In 3D it is drawn from depth and normals over the finished picture (`starters/godot-3d/game/shaders/ink_*.glsl`), about 1 ms at 3440 by 1440.
- **Set pieces have a thinner, greener line than figures**, or they look "pasted on like stickers" (Skargard).
- **Detail where the eye rests**: face, hands, weapon, door, the edge of a roof. Large quiet fields between. Detail everywhere is noise.
- **Grain in every fill**, faint (2 to 4 parts in a hundred), and flat areas stop looking like plastic.
- **Too smooth is the commonest fault of things made by script.** Of a wall: "a very nice 3d effect so i love that. It just its too smooth and looks almost like manmade cement wall" (Robin). Break the edge, vary the rows, let one stone stand out, chip a corner.

## Composition in a game that moves

- **Something near, something in the middle, something far**, in every direction he is likely to look: a branch or stone, the place itself, a hill or mast in the haze.
- **Light the goal.** The eye goes to the brightest spot with the strongest edge; put the door, the path, the foe there.
- **Overlap things and break the horizon.** A row of things with air between looks like a shelf in a shop.
- **Odd groups, uneven spacing, one large with two small.** Never a grid (`look-of-the-world.md`).

## Judging a picture

1. Take it at the player's size, at three hours of the day, from where he stands. Not from a pretty angle he never has.
2. **Say the worst thing first.** Then the next. Mend the worst, look again. Three rounds do more than thirty small ones.
3. Beside it: a picture of the real thing or of the reference. What do they have that this lacks? Answer in things one can do ("the shadow side is as bright as the lit one"), not in feelings.
4. **For something big, three reviewers who have not seen each other's notes**, twenty findings each, then they argue twice and agree on ten (Skargard: this found what one eye had stopped seeing). `studios/Art Director/docs/rules.md` has more on it.
5. Never say "looks good" of a picture that was not opened. Never judge one that was made smaller.

## What Robin has liked and turned down

| Liked | Turned down |
| --- | --- |
| water with light in it, wide warm beaches, soft ground | ground that looks square; tiles that show |
| "Looks great!" of depth in seven layers that move at different speeds (FapleGlory) | "It looks too bland everywhere" (MrDriver); "Right now it looks bland." (Drok) |
| "These types of edges look nice tho." of shelves in a cliff that came by accident | "a bit of a mobile game, it lacks character and art direction" (2026-10-07) |
| the sun that swings over the day: "Amazing" | "some weird filter over it" (2026-10-12): warmth laid over the picture instead of in the light |
| "Thats much better": three torches and one faint beam (FapleGlory) | "That light looks too much disco." |
| hits as thrown paint (the shooter) | "Right now it looka very \"ai\"." of a hand with a gun; "too primitive and geometric" of magic (Zite) |
| classic drawn figures, smooth | pixel figures for the hero; trolls that are goofy or smile |
| choices shown side by side, large | "The clouds look kinda crap tbh." |

- **"AI-looking" means**: everything equally smooth, equally lit, equally spaced and symmetrical, with gradients instead of decisions. The cure is decisions: one light, one worn edge, one crooked thing, large plain areas.
- **An unplanned effect that looks good is shown to him before it is taken away** (Robin, 2026-10-12).
- **Bright, lush and happy unless the game says otherwise.** Dark is for a place, not for a game.

## References without copying

- **Real things first**: photographs of old barns, real wolves, old maps, tools in a museum. Museums and Wikimedia Commons say the licence on the page; write it down with the link.
- **Other games are for how a thing feels or is solved**, never for names, faces, icons, creatures or a layout.
- **Look at many, close them, then draw from notes.** One picture followed closely is a copy; twenty give the rule they share.
- Robin's own pictures and words go before all of it.
