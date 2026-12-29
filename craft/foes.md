# Foes: beasts, men, crowds, bosses

How a single blow is made: `fighting.md`. Way-finding is here, for foes, helpers and a tap of his finger alike.

## The rules that matter most

1. **Fair in number, dangerous in turn.** Two at most strike at once, with a gap between; the rest circle, shout, wait.
2. **A foe is a few numbers and one habit.** The habit is what one remembers: the boar runs straight, the wolf comes from the side, the shield man waits, the thrower steps back.
3. **Told by the body, open after.** The bigger the blow the longer the telling and the longer the opening.
4. **The first fight of a game is one alone**, and can be won by a careless hand.
5. **What hears, what sees and what is called are three limits.** A sound may alarm a whole place; it fetches only the near ones.
6. **They find the way or stand still with dignity.** Running into a wall ends all belief.
7. **Nobody of his own ever blocks him.**
8. **Move them at any heading, turn them softly**, and let them die with weight.

## A foe as a row of data

`name, body, hp, harm, run, trot, see, ring, wait, poise, blows [ wind, length, lands, from, reach, step, rest ], habit`

| Foe (Skargard; hero 100 health, a sword does 9) | Health | Harm | Run | Sees | Told, s | Lands after, s | Open after, s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wolf | 64 | 21 | 7.6 | 15 | 0.50, second 0.34 | 0.19 | 0.85, 0.60 |
| boar | 58 | | charge | | 1.25 the first time, then 0.90 | | 1.15 missed, 1.5 against a tree, 1.9 parried |
| farmer | 45 | 9 | 4.6 | 14 | 0.70 | 0.2 | 1.10 |
| axeman | 70 | 16 | 4.6 | 14 | 0.50, 0.78 | | 0.75, 1.0 |
| spearman, reach 2.55 | 62 | 14 | 4.6 | 14 | 0.52 | | |
| swordsman | 80 | 14 | 4.6 | 14 | 0.42, then 0.24 | | 0.60, 0.85 |
| berserker | 95 | 18 | 4.6 | 14 | 0.36, 0.20, 0.34 | | 0.4, 0.4, 1.35 |
| archer, from 26 m | 45 | 13 | 4.6 | 26 | 1.15 | | |
| a captain | 170 | 19 | | | | | |
| a great old bear, the boss | 480 | 40 | 6.0 | | 0.72, 0.98, 0.55 | | 1.1, 1.45, 1.5 |

- **Aim**: it follows him while it draws back (9 radians a second) and is fixed for the last **0.16 s**. That is the moment to step aside.
- **Poise**: the first light blow staggers a man, the next within 1.7 s does not. Heavy and parry always do. Without it anybody dies to one button.
- **Learning**: after three quick blows in a row the shield is up more often (0.13 for each). It answers a habit, it does not cheat.
- **A shield**: up 1.3 to 2.5 s, down 0.9 to 1.9; behind it a man turns at 2.4 radians a second, so one can get round him.
- **Balance**: a bar that parries, bashes and hard blows fill; full, he stands open for 2 s.

## Many at once

- **Two turns to strike**, 0.55 s between two blows (0.75 in the 2D game). After he has landed three quick blows one more dares, and the gap is halved.
- **The rest stand in a ring** at 3.6 m (wolves 4.6), spread at least 0.75 radians from each other, each with its own wait of 0.8 to 2 s. One cuts behind him. They show that they would like to.
- **A parry makes the others falter**; a finishing blow frightens those within 6 m for 0.8 s.
- **The group wakes together**, not one by one.
- **After a fight there is peace**: two minutes until the next pack.
- **A leash** of 60 m in the open, 16 in a town; in a house a floor counts three times its height. Then they go home.

**Battles of many against many** (raids, armies): "everything just gathers up like ants around a target... more like lots of individual battles where things can go either way" (Robin, 2026-10-13). What mended it in the 2D Viking game:
- **Duels first**: one man of each side on one man; two on the hero. A second joins only after 6 s without an end (his own men help each other after 3), and never a third.
- **The rest hang back**, 5 to 7.5 m from the nearest fight, and wait for a place; one behind a full gate looks for another way round after 3 s.
- **Each fight makes itself room**: the middles of two drift apart until 3.3 m lie between.
- A man struck by somebody else turns on *him* for 2.5 s. A householder fights nobody more than 9 m from his own door.
- Men wound each other far less than the hero wounds them (0.15), so that the battle lasts and he decides it.
Measured by bots, five against five a coin's toss; played little by Robin.

The shooter's street, before and after "You get swarmed" (Robin, 2026-12-24): 15 men to 10; a shot fetches those within 14 m, not 20, and no longer all who saw the flash; a shout 9 m, not 16; at most two aim at once, not all; from seeing to aiming 0.6 to 1.1 s, not 0.15 to 0.5.

## Seeing and hearing

| | Skargard's raids | The shooter |
| --- | --- | --- |
| sees | 30 m by day, 11 by night, half in mist; full within 60° to each side, half to 100° | 55 m with a rifle, half by night |
| needs to be sure | 0.25 s at arm's length to 2.5 s at the edge | gunman 1.0, rifleman 1.2 |
| hears him | creeping 2 m, walking 5, running 10 | running 10, sprinting 15, creeping none |
| hears | blades 22, a cry 30, an axe on a door 32, a horn 110 | a shot 14 to 80, by the gun |

A deer flees from 4 m if he stands, 5 creeping, 9 walking, 16 running, 20 sprinting. A foe who is not sure turns his head, then walks to look; the player can read each stage.

## Habits worth having

(A list to pick from, not all built.) Runs straight and cannot turn. Comes only from behind. Steps back and throws. Hides behind a shield until bashed. Calls others and is weak. Leaps from cover. Flees at a quarter of his health and fetches a friend. Carries what it stole. Fears fire. Sleeps. Lies in wait under something. Protects one other. Explodes a second after its death.
One field or level: three kinds with three habits, then their mixtures. A new habit is met alone first.

## Bosses

- **One idea each, told in one sentence, that no other foe has.** From the shooter's nine: he fires three and three and must load; he puts the lights out and only the candle on his hat is left; he runs to another room and laughs there; he swims, and only bubbles show where. A captain with more health is not a boss.
- **Told three ways**: a line or a gesture, a sound, something to see. Judge each at its real distance.
- **A second half**: at half his health something changes, once.
- **He who flees may be lost from sight for a moment, never lost** (after Robin could not find one in a town on a cliff).
- **How long**: 75 to 110 s for one of the road, four minutes for the last. Skargard's bear 19 to 34 s at the bot's hand. Robin asked for 30 percent more for the shooter's.
- A large body: his hands or head are what one strikes; stand where the arm falls and one learns.
- He heals back at most half of what he has in one fight, or some builds never win (Zite: fights of 120 rounds).

## Finding the way

1. **A net of squares** (0.5 m) for each height one can stand at, joined where a body can walk from one to the other. Stairs join the floors by themselves. Made once, changed where a door opens or a crate stands.
2. **Pieces**: colour each connected part. "Is there a way at all?" is then one comparison. Searching a whole land for a way that is not there cost 50 ms (Skargard).
3. **A\* over it, then pull the string tight**: walk straight to the farthest corner that can be seen past both shoulders (0.42 m to each side).
4. **The body and the net agree**: the net is made with the body's own width and asks the same world.
5. **At corners** a point is passed when it is behind him along the way, not when he is near it. The first point of a new way is where he stands. Pushed past a corner he never turns back for it.
6. **Four seconds about one spot**: a new way. Eight: he gives up and goes home, or is gently set on his way out of sight.
7. **Many to one goal** (him): one table of distances walked out from the goal, a slice of 5 000 squares a step; everybody goes to the neighbour that lies nearer. The same table gives a mark that shows *him* the way (`level-design.md`).
8. **Doors**: one at a time; who comes out goes first; nobody stands in one. Companions within reach of the hero step aside at 4.6 m/s.

An outdoor field without houses needs none of it: walk straight, slide round circles, and give up after 4 s.

## Companions

(Where no game is named, mine and not tried.) They keep 2 to 4 m, a little behind and to the side, and spread; into a small house they do not follow, they wait two paces off its door (Skargard). They fight whom he fights, or him who strikes the hero. They take a share of the blows so that he feels helped, and never the last blow on a boss. They run when he runs, sit when he sits, and catch up unseen when left behind. One line now and then, never in a fight.

## What it costs

Only those near think each frame; the rest four times a second, the far ones asleep (beyond 90 m, or a screen and a half). A man on firm ground is asked eight times a second whether it still holds him: 0.5 to 0.7 ms a step for a whole level instead of 2.9 (Shooter). Twelve men in a ring 3.6 ms in Godot, four wolves 1.7 (Skargard).

## Faults we made, and what mended them

| What | Mend |
| --- | --- |
| Beasts were shot dead from afar without moving | a grudge of 12 s: they come, or flee |
| A fleeing deer ran into the sea or a wall | fifteen headings tried, the most open one taken |
| Men upstairs came down into the room under their post | the height counts in the leash |
| A house full of men emptied itself into the street at the first shot | they keep to their rooms (`keeps`) |
| Hunters stood at the pier for ever | who boards a boat is let go, and none goes where he cannot stand |
| The way-finder said "a way" to a shut room: the nearest place it could reach | compare the pieces first |
| Mended ways made the game harder | weigh them on all levels like a new weapon |

More: `lessons/fighting-and-balance.md`, `lessons/world-and-levels.md`.

## Testing it by script

1. **Each foe alone against a hand that never steps aside**, one that does a third, two thirds, always: the table in `fighting.md`.
2. **Two, three, four of them**, and count blows that land within 0.4 s of each other: none.
3. **Walk each foe from its post to the hero and home** in every level. Count seconds without way.
4. **The wake-up**: from the start, one shot, one minute standing still: who came? Write the number beside the level's name.
5. **A picture of each telling** from his camera at 3, 6 and 8 m. Can it be read?
6. A hundred of them in one place: the frame's time.
