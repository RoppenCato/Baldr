# Board, cards, dice

Turns, luck one can work with, a table one likes to look at. Robin's own is Zite (a board world for the phone: dice for the way, fights by turns, loot, classes, friends). Its shape lies in `starters/phone-pwa/`.

## Its heart

**A small choice with a large face.** One tap, a clatter, and something happens that he half hoped for. Luck deals, he decides.
- Between two rolls there is always something to decide, and between two choices always something to hope for.
- **He sees what will come, and answers it**: the foe's next move is shown; then a guard is a thought, not a guess (Zite).

## The smallest loop, built first

For a board: twelve squares in a ring, a die, three kinds of squares (gold, a fight, an event), one fight of four rounds, one shop. For cards: ten cards, three foes in a row, one card of three after each. Five minutes.

**Good means**: "one more" without a reward having been promised. In a fight: his thumb stops in the air before he taps.

## The order to build in

| Step | What | Done when |
| --- | --- | --- |
| 1 | **The rules as one pure function**, no picture: `apply(state, action, rng, now)` gives a state and events | a thousand games run in seconds |
| 2 | Twenty games by hand, on paper or in grey | which choice was never a choice? |
| 3 | The table: pieces, dice, cards that move with weight | a die is a pleasure to throw |
| 4 | The fight, with the foe's next move shown | guarding is right about one time in three |
| 5 | Three ways to build oneself, each *played* another way | |
| 6 | Finds that change the rules, not the numbers | |
| 7 | The rhythm: small, small, elite, rest, boss | |
| 8 | Many runs or many days: what remains | |
| 9 | Friends: the same rules on a server | `platforms/online.md` |

## Starting numbers

| What | Number |
| --- | --- |
| a turn | one to three taps; what moves on the screen after it at most 1.2 s, and a tap hurries it (mine) |
| a fight | 4 to 7 rounds; a boss 8 to 12, with one trick of his own and a second half at half his health |
| harm (Zite) | attack times the move, less half the armour, 2 up or down; critical double, never over 60 % |
| guards (Zite) | block half, dodge three in ten, brace for mana, counter for half |
| growing by tier (Zite) | health 1.25, harm 1.15, armour 1.12. With 1.3, 1.18 and 1.15 the middle broke |
| healing in one fight (Zite) | at most half of one's health |
| levels to 30 (Zite) | six to seven and a half hours by the bot, up to three falls |
| a day (Zite) | 20 rolls, night at the tenth; something on the calendar |
| rarity | 70, 22, 7, 1 |
| a run of cards | 12 to 18 fights, 25 to 45 minutes, a deck from 10 to about 25 (mine, not tried) |
| choices | three, always; four is too many on a phone (mine) |

## Luck that is fair

- **From one stream with a number**: the same seed, the same game. The rules throw the dice, never the picture; the picture shows what was thrown.
- **Bad luck gives something small**; four misses in a row make the fifth sure.
- **Show the odds** as what will happen: "2 of 6", not "33 %".
- **Rewards are for choosing, not for luck** (Robin, 2026-11-04).
- Never the same event twice within ten.

## What carries it

- **Weight in the hand**: a card lifts, leans and lands with a small sound; a die rolls, hits an edge, stops a moment too late.
- **Words**: a card's text in one line, the same word for the same thing, numbers already reckoned.
- **Ways to play, not talents**: "Warrior is a bit boring. It feels like everything ia about healing." (Robin, 2026-11-10). Each branch was remade: one holds and spends, one goes in and out of the shadow, one lays things on each other; and bridges between two of them.
- **Few things on the screen**: a stall of five that changes, not a shop of forty.
- **A great chest** stops the game and is opened slowly; a tap hurries it. He asked for the same in the next game.

## Taking from Baldr

`starters/phone-pwa/`: rules, tests, the client, saves, an app on the phone. For an idea within the hour: the board way of `starters/small-2d/`. `library/sounds/zite/` for taps, coins, dice.

## What goes wrong

| What | Mend |
| --- | --- |
| One best answer in every round | let the foe's moves differ in what beats them; count what the bot chooses |
| Healing wins everything, fights last 120 rounds | an end to what one can heal in a fight |
| Finding things "constantly" | fewer and larger; an old thing turns into money by itself |
| A guard that pays only when it is hit | it pays for the right choice |
| Every animation must be waited for | a tap ends it |
| The rules in the button | step 1 again |
| The bot wins, he does not | the bot sees the odds; show them |
| A wizard fell 55 times | the bot did not drink: look at the bot first |

## Three ways to make it one's own

1. **The board remembers**: a square where something happened looks so for the rest of the game, and the last game's board is where the next begins.
2. **Cards are people**: they come along, quarrel, leave; a hand is a crew.
3. **One die for everybody**: what I do not use of it you get.

## Testing it

- **A thousand games by three bots**: one takes the first thing, one reckons one round ahead, one follows one way of building. The careful one wins clearly; no way of building is more than a tenth from the others.
- **What was never chosen** and what always: both are mended.
- **The longest game and the shortest**; hours to each tier; falls; money left.
- **The same seed twice** gives the same game; a saved one goes on the same way.
- **By hand**: ten fights, one thumb, standing up.

## To ask him

1. A run with an end, or a world he comes back to each day? 2. Alone, against, or together? 3. What is the luck: dice, cards, or both? 4. How long is one sitting?
