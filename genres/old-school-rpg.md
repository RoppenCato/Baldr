# The old-school role-playing game, played alone

The online role-playing game of around 2000, as one remembers it: a town with a smith, a field full of beasts, a class with one weapon, a bar that fills, a piece that drops. Made for one player, in a world that
still feels full of people. This is Robin's next game after the survival game, with that game's handling: seen from behind, running, a sword that is felt.

The numbers are first settings, played through by a bot and felt by nobody. They lie ready to use in `genres/rpg/*.json`; `node genres/rpg/check.mjs` checks them and plays six classes from level 1 to 60.
Real games are references for how the kind works. No name, map, picture, line or table of one goes into ours.

## Its heart

**Being a little stronger every ten minutes, by one's own hands, in a place one likes to be in.** Three pleasures carry it:

1. **The blow**: a swing that lands, a number that jumps, a beast that falls apart into coins. He does it ten thousand times, so it is the first thing to be made good (`craft/fighting.md`).
2. **The next thing is always in sight**: the bar at 80 percent, the piece he may wear in two levels, the gate he has not walked through.
3. **The place**: a field with its own light, its own song and its own three beasts, where he can stay an evening.

Robin on what he wants of such games: "The feel I want is the grind of WoW, MapleStory and Priston Tale" (Robin, in Drok). And on friction: "A game like WoW is partly fun because of friction. Getting Tame Beast at 10 is fun, but
not having a pet before 10 is miserable." (Robin, 2026-10-11). So: **keep the friction, take away the misery.**

## The smallest loop, built first

One field, one town square, two beasts and a boss, one class, levels 1 to 6. About fifteen minutes.

He runs out of the gate, fells piglets in twos and threes, coins and now and then a piece fly to him, a level comes with a light and a sound, he puts a point in a skill, walks back, buys a better sword, and goes for the boss.

**Good means**: he wants to fell one more camp when you ask him to stop. Judge in this order: the swing and the hit; the time from one camp to the next (under 6 s); the drop (seen, heard, flies to him); the level's moment.
Nothing else is worth building until this is good. `concepts/examples/old-road.json` is this loop as a file.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | The blow, the hit, the fall, the coins | ten minutes of one beast is no chore |
| 2 | Camps that come back, three kinds, one field dressed and lit | he never waits for a beast, never has five on him unasked |
| 3 | Levels, stats, the first six skills, numbers that jump | each level is felt in the next fight |
| 4 | Pieces, rarities, wearing them (seen on the body), the bag | he looks at every drop's colour |
| 5 | The town: smith, herbs, warehouse; money in and out | he goes home because he wants to, about every 15 minutes |
| 6 | Flasks on keys, falling and getting up | a fight can be saved by a key |
| 7 | The boss, the champion, the rare one, the book of beasts | he goes looking for something |
| 8 | The second field, the quests, the gate | going on feels like a journey |
| 9 | Two more classes | the same field is another game |
| 10 | The forge, gems, the market, companions, the folk in the fields | the money has somewhere to go, the world is not empty |
| 11 | Fields to level 20, the first oath | **chapter 1 ends here**: about three hours |
| 12 | The next town, the next band | one band at a time, each with its light, its song, its three beasts, its boss |

Do not build twelve fields and then the blow. Do not build six classes before three are different.

## Levels

`minutes` in `levels.json` says how long a level shall take a person; that is the one number to change by hand. `node genres/rpg/check.mjs --fit` then plays it and works out the xp. The table as it stands:

| Level | Minutes | Beasts felled in it | Xp to the next | An ordinary beast: health, blow, xp, gold | Hours so far | Opens |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 15 | 225 | 26, 23, 10, 4 | 0 | the first town, the first field, a skill |
| 3 | 3 | 23 | 365 | 35, 34, 11, 4.5 | 0.1 | a skill |
| 5 | 5 | 34 | 640 | 46, 45, 13, 5 | 0.2 | the second field, new metal |
| 8 | 8 | 70 | 1 285 | 65, 63, 15, 6 | 0.5 | |
| 10 | 10 | 72 | 2 065 | 80, 74, 17, 6.5 | 0.8 | the third field, the skill against groups, new metal |
| 15 | 13 | 93 | 4 170 | 134, 106, 23, 8.5 | 1.7 | the fen, new metal |
| 20 | 16 | 150 | 7 765 | 214, 139, 30, 11 | 2.9 | the second town, the first oath, companions, the horse |
| 25 | 18.5 | 159 | 10 615 | 333, 173, 40, 14.5 | 4.3 | new metal |
| 30 | 21 | 107 | 16 710 | 509, 210, 54, 19 | 5.9 | a dungeon, a room of one's own |
| 35 | 23.5 | 262 | 25 305 | 766, 249, 73, 25 | 7.8 | new metal |
| 40 | 26 | 293 | 37 110 | 1 140, 289, 97, 32 | 9.8 | the third town, the second oath |
| 45 | 28.5 | 226 | 64 805 | 1 680, 331, 130, 42 | 12.1 | a second companion |
| 50 | 31 | 489 | 109 945 | 2 455, 375, 174, 55 | 14.5 | above the clouds |
| 55 | 33.5 | 369 | 140 595 | 3 561, 421, 233, 72 | 17.2 | new metal |
| 59 | 35.5 | 416 | 157 165 | 4 775, 460, 294, 89 | 19.5 | the last oath |

The blow is before armour (a plain suit of the level takes two fifths off it) and before he steps aside. Single levels swing (quests come in lumps); five in a row hold their time.

- **Twenty hours to 60**, first in three hours to 20. In an old game of this kind that he played alone Robin had the kills to the top cut from about 169 000 to 21 000, which left 100 to 250 a level in the long middle.
  When the middle drags, cut the middle, not the start.
- **Every ten levels change how one plays**, not only the numbers: 10 a blow for groups, 20 the oath and a companion, 30 a room, 40 the great blow of the class. "It's boring to get the finishers so late" (Robin): the first big blow comes at 1, not at 40.
- **Never more than eight levels without a new skill** (the script refuses it).
- A beast above him gives 5 percent more xp a level (to 25); far below him it fades to a tenth. A level above costs him 4 percent of his blow and adds 4 to theirs: he may go where he does not belong yet, and feels it. No walls, no locks.

## Classes, points, skills

Six in `classes.json`: Warden (sword and shield), Reaver (great axe), Lancer (spear), Strider (bow, a hound), Kindler (staff), Mender (mace, heals). **Build three first**: Warden, Strider, Kindler: one near, one far, one with magic.
A class is a weapon, a walk, a sound and one sentence of how it fights. If two sentences could change places, it is one class.

- **Three branches of four skills** each (`skills.json`). Eight ranks; the first rank gives two thirds of the last, so a point is felt at once. 66 points at level 60 against 96 places: he chooses.
- **Four stats, four points a level**: might, grace, mind, vigour, half a percent each. The class says how to spend them and does it by itself until level 10. Resetting is free to 20, a fee after.
- **Skills on the keys 1 to 8 and the two mouse buttons.** A skill starts the frame it is pressed. No skill without its own movement, sound and light: twelve good ones beat forty pale ones.
- **Talents that only add a number are dull.** A good one changes what he does: a parry makes the next blow sure; the hound finds what fell; fire on poison bursts (Zite: each branch was remade once so that it is *played* differently: one holds and spends, one goes in and out of the dark, one lays things on each other).
- **The oaths** at 20, 40 and 60 stand where old games have a change of class: a level **and** bosses of his own choice, counted whenever they fell. A page shows how far he is. He gets a title, a cloak, the next row of skills.

What the bots say (nine lives a class): all classes reach 60 in 17.5 to 22.5 hours, and no branch is more than a tenth from its sisters. The Kindler is fastest and most fragile, the Warden slowest and safest.

## The fields

Seventeen places in `zones.json`: three towns, ten fields, four dungeons, in bands of five to seven levels that overlap. One kind of light, ground and song each.

- **Camps**: two to five beasts together, 34 m apart (a run of 6 s), wandering a little round their fire or their stone. Another camp is always in sight.
- **They come back** after 12 to 16 s in the first fields, 40 in a dungeon, never within 30 m of him and never where he looks. A field may not run dry while he stands in it.
- **They mind their own business** in the first field: only the struck one and its neighbours come. From the second on some see him.
- **At most two strike at once**, half a second between two blows (`craft/foes.md`). The pack is what makes him feel strong; the queue is what keeps it fair.
- **Seven ways to fight** (`beasts.json`): plain, quick, slow, heavy, charger, thrower, caller. A field has three kinds of three ways. A new beast is a body, a way, a size, a colour and a sound: a row in a table, not a new system.
- **A champion** in one camp of ten or so: a beast with a name, a quarter bigger, in another colour, four times the health, twelve times the luck. **A rare one** walks each field alone and is back in 20 to 40 minutes.
- **A boss at the end of every field**: 75 to 110 s alone, big, slow, told; two pieces, one for his class; back in 15 minutes, never hours. The last one takes four minutes. A boss that drops nothing is a broken promise.
- **The book of beasts**: a page for each kind at 10, 40 and 120 felled: its picture and what it drops, then a little more harm to it, then a small lasting gain. It gives old fields a reason.

## Loot

- **A piece** = metal (a new one every five levels) + kind + rarity + affixes + plus. 13 metals and 17 kinds make 221 base pieces out of 30 rows (`items.json`).
- **Colours**: common 70, fine 22, rare 7, epic 1 in a hundred; named ones from bosses, each with a power that changes how he plays, not a larger number.
- **About one piece for 18 beasts; after 28 without one the next has it.** Six of ten are for his class. The level is from six under the beast to three over. He puts on about 54 pieces on the way to 60, one every 20 minutes or so, more often early.
- **It jumps out of the beast, lies in its colour with a thin light over it, and flies to him** when he comes near (Robin's picks for Drok, 2026-11-20: "items should pop out of monsters when dropped"). A rare one is heard before it is seen, an epic lights the ground for a second. Coins always fly by themselves.
- **Comparing is obvious**: "when you look at a sword you should see your equipped one next to it" (Robin, 2026-11-20). Name in its colour, the one number, better or worse, then the rest. A bare place is filled at once by the first thing that fits.
- **What he wears is seen on him**, the big pieces: weapon, shield, hat, coat. The colour of rarity shows on the ground and in the bag; "No glow on the hero" (Robin, for Drok).
- **A great chest stops the game**: "a big pop up screen and the game pauses" (Robin, 2026-11-20): it charges, it bursts, then one card after the other, a tap hurries it. For bosses and the rare ones only.
- **Asks**: a level, and a stat his class reaches by itself. A piece for later is a promise, so say "in 2 levels", not a red cross.
- Junk sells with one press. A bag that asks for a decision every minute is work.

## Flasks, weight, falling

- **Flasks on their own keys**: 35 percent of the health in 3 s, 9 s until the next. Cheap (a beast's worth) so that nobody saves them up. A good hand drinks 3 to 12 an hour, a clumsy one about 20.
- **Weight as a gift, not a chain**: under half of what he can carry he runs 6 percent faster. Full: nothing more is picked up by hand, but his mule sells it on the way for half. **He is never slowed** (Robin's standing rule: reward, do not punish; nothing that drains, wears out or cuts his breath).
- **Falling**: up again at the field's gate or the town in 3 s, a twentieth of the gold he carries gone (for Drok he picked a tenth; ask), no xp, no gear, nothing lying about to be fetched. A hand that steps aside less than half as often as a good one falls one to nine times in ten hours.

## The forge and mixing

The old thrill is the hammer in the air. The old misery is the broken sword. Keep the first.

- **Plus 1 to 10**, 4.5 percent each: 100, 100, 100, 90, 80, 65, 50, 40, 30, 22 percent. **A miss takes the stones and the price, never the piece, never a plus.** And the piece stays *warm*: 12 percent more for its next try, until it takes.
- **The bold blow**, from +3, his own choice: half the chance, two plusses at once. That is where the heart beats.
- The moment: three strikes with a pause before the third, the sound, then the light or the hiss. 1.8 s, and never skipped for the high ones.
- **Mixing**: three gems, stones or flasks of one kind make one better; one time in ten, two. Never nothing.
- For another of his games Robin wanted a miss to use up one of the piece's places, with the piece kept (Drok). Which of the two: ask him (at the end).

## Money

Say every price in **kills**, not in gold: `gold_kill` in `levels.json` is what one beast gives, a weapon costs 42 of them, a flask 1.2. Then a price stays right when the money changes.

| Levels | Comes in: beasts, sold, quests | Goes out: flasks, pieces, forge, great wishes | Spent |
| --- | --- | --- | --- |
| 1 to 10 | 506, 191, 240 | 7, 162, 81, 151 | 43 % |
| 11 to 20 | 1 610, 585, 303 | 9, 142, 557, 729 | 58 % |
| 21 to 30 | 2 229, 891, 363 | 14, 112, 856, 1 300 | 65 % |
| 31 to 40 | 3 206, 1 128, 306 | 22, 81, 1 006, 2 100 | 69 % |
| 41 to 50 | 4 452, 1 436, 219 | 45, 63, 1 425, 2 704 | 69 % |
| 51 to 59 | 4 511, 1 478, 335 | 57, 35, 1 560, 3 796 | 86 % |

- **A great wish in sight, always**: a bag at 5, a horse at 20 (half an hour's money), a room at 30, a house at 50 (`shops.json`). He should be able to say what he is saving for.
- A shop pays a tenth of a piece's price. When it paid a fifth, selling was two fifths of all income and only a quarter of the money was ever spent (the bots here; Zite came to the same).
- Answer first "how much does an hour give at this level, and what should the best thing cost?", then tune what gives it.

## The town

Small enough to see across: 30 s from gate to gate. Smith, tailor, herbs, warehouse and forge round one square, each known by its sign, its sound and its light; the forge's hammer is heard at the gate. From the second town also the stable, the Four Benches (companions), the market, the jeweller.

- **The shop is a stall**: six pieces for his class and level, new ones every 15 minutes. Not a list of eighty: Robin found full shops overwhelming (Zite, 2026-11-03). The herb woman always has everything.
- **The gate** takes him to every gate he has stood at. He walks there once; the road is part of the field. A recall flask from anywhere, 4 s.
- **The board**: three counted quests and a boss for each field, each with a sensible gift; then three small ones a day without end. Forty beasts at the most, never "ten more" for its own sake. The words: `craft/story.md`.

## A world with people in it, for one player

What the others gave in the old games, and what gives it here (`helpers.json`):

| They were | Here |
| --- | --- |
| a party | **companions** hired at the Four Benches: one stands in front, one heals, one shoots, one burns. They take a tenth of the gold and make him 3 to 10 percent faster and much safer. They speak now and then, never in a fight |
| the others in the field | **folk who train there**: about 14 near him, 120 in all. They fight the same beasts at their own camps, level up, sit down, move on when they have outgrown the field. The far ones are only a line in a table |
| the market | **stalls kept by the folk**, with what they found: prices swing 35 percent, some are sold out, one a day is a bargain |
| rivals | three with names, near his level, who greet him, boast, gain levels as he does, and will **duel** at the ring by the town |
| the chat | lines above their heads and a quiet log: what dropped for whom, where the rare one was seen, "I'd be careful walking in these woods". It is useful: rumours are true |
| showing off | they turn to look at an epic weapon |

Robin has played an old online game alone among some hundreds of such made players, "in a world that is still full of people"; that is what kept it alive for him. The rules that make it work: they never take a beast he has struck,
never stand in his camp unasked, never reach a boss before him, and are never better than he is at his own thing. Begin with twelve who walk, fight and sit. That already changes the field.

## The grind made pleasant

- **Something every ten minutes** (levels 1 to 30) or every fifteen (after): a level, a piece worn, a page of the book, a champion, a quest, a plus. The script prints the longest dry while; today 5, 8, 10, 14, 14 and 15 minutes by tens of levels.
- **A chain**: fell the next beast within 6 s and a small counter climbs; each ten adds a percent of gold, to 10. It ends quietly. It says "go on" without a word.
- **Sound**: the coin, the level and the rare drop are the three sounds he will hear most and love or hate. Several variants, never louder than the blow (`craft/sound.md`). Each field its own song; none in fights (Robin, for the survival game: "Skip combat music during combat").
- **Numbers**: his own white and round, a critical larger in amber, his wounds red by himself. No more than eight at once; add up those of one blow.
- **The feet**: 0.3 s between the last blow and running on. Loot never stops him. No window opens by itself in a field.
- **Rested**: after a night or a real break, the first level's worth of beasts gives half as much again.

## Handling and view

The survival game's: `craft/movement-and-physics.md`, `craft/camera.md`, `craft/fighting.md`. What differs here:

- Run 5.0 m/s, no breath for running; breath or mana only for skills and the dodge. (4.4 suits a wood; fields want a little more. Not felt yet.)
- The eye a little higher and farther, 7.5 m, to see the camp; the wheel from 3 to 12. It never turns by itself.
- A light pull of the blow towards the nearest foe within 40 degrees of his look; Tab holds one, or nothing does. He aims with his body, not with a cursor.
- **Or the classic way, a foe chosen and an attack that goes on by itself** (Robin, 2026-12-31, for Zite World: "normal world of warcraft combat"). A right click on a foe begins it, a left click only chooses; out of reach it waits without a word and begins as he gets there; it goes by the weapon's speed, **and no timer is shown** (we drew one: "I dont want that visually"). When his foe falls it goes on with the next that already fights him. A caster's wand or staff shoots between spells and never delays one. Its sounds are heard for hours: groans and cries at small blows only now and then.
- **Tell a click from a turn of the eye as the button comes up**: held under 0.24 s, or under 0.4 s and hardly drawn (mine, not felt yet). A click on somebody too far off to speak to is a click on nothing, or it seems lost.
- Blows reach two or three foes from the start. Fields are for many, bosses for one.
- Killing pauses are short (`craft/fighting.md`): with ten kills a minute a long one is a stutter.

## Taking from Baldr

| Need | Where |
| --- | --- |
| the hero, the eye, the blow, foes, land, sky, menus, saves | `starters/godot-3d/` (or `starters/web-3d/` when it must open on a phone) |
| levels, pieces, skills, shops, the town | the role-playing kit: `starters/godot-3d/game/src/rpg/`, with its copy of these tables in `game/data/rpg/` (its `numbers.mjs` fetches them). In a game made from it that copy is the source |
| bodies, houses, trees, weapons | `library/models/`; each beast's `body` in `beasts.json` names a stand-in |
| blows, coins, steps, places | `library/sounds.html`, then soundbox |
| pictures of light for each field | the `look` of each zone is a sentence for the Art Director |

## Saving, and a sitting

Saved at every level, piece, quest and town, and every 30 s; on the disk with a version number and the last three kept. Several figures, one warehouse for all. Leaving is always free: he comes back where he stood, with the camp round him asleep.
A sitting is 40 to 90 minutes: two or three levels, a boss, a trip to town. It should also work for ten minutes: one quest. On the start screen: his figure in what he wears, the level, what he was saving for.

## What goes wrong

| What | Mend |
| --- | --- |
| The blow is a stand-in for months | step 1 first; Robin feels it before a second beast is made |
| A bot says "20 hours", a person says "slow" | the bot walks straight and never looks. The script already multiplies by 1.6 (from one game, Drok); ask him after an hour and set `PERSON` in `check.mjs` by his answer |
| The near fighters could not reach the throwers and fell by the hundred | a thrower is always reachable, and steps back no faster than he walks (found by the script here) |
| No money for flasks, so more wounds, so no money for armour | the first pieces before the full belt; falling costs a share, never a sum |
| Upgrades every two minutes, then none for an hour | the counter that promises a piece; metals every five levels |
| A quest list that is a shopping list | three to a field, none repeated with another number |
| Seven systems half done in one field | the table above, one step at a time |
| He is lost in the second field | the boss's hill is seen from the gate; the road is a road (`craft/level-design.md`) |
| Two hundred folk think every frame | only those within 60 m think; the rest gain a level by the clock |

## Three ways to make it one's own

1. **The band that grew old**: the folk in the fields are the players of an old game whose world is about to close; each has a story, and the last boss is the one who shuts the gate.
2. **One field, four seasons**: a small land that changes with every ten levels instead of twelve lands; the first camp is still there at 60, and so is the first piglet, enormous.
3. **The town is the hero**: what he brings home builds it; the smith gets a better forge, the square fills with people, and the enemies come to it at 20, 40 and 60.

## Testing it

- `node genres/rpg/check.mjs` after every change to a table; `--quick` while trying; `--to 20` for the first chapter; `--hand 0.4` for one who does not step aside. It refuses broken rows and prints minutes, money, bosses, dry whiles and falls.
- In the game: a bot that hunts by the same keys for ten minutes a class (`testing/`), its minutes for level 1 to 6 beside the script's. A large difference is a fault in the game or in the script; find which before a number is moved.
- By eye: the first camp, the drop, the level's moment, the town square at his full size. By ear: a minute of blows and coins.
- Not tried: any of it in a game by a person. The chain, the rested gift, the cost of falling and the pace of walking are guesses, and the script does not know them.

## To ask him

1. Which class first, and which second? 2. A miss at the forge: warmth, as here, or a place on the piece used up? 3. Falling: a twentieth of the gold, a tenth, nothing? 4. How many hours to the top: 20 as here, or 40? 5. Do the folk speak like people of that world, or like players of an old game?
