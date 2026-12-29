# Numbers: how hard, how fast, how much

## The rules that matter most

1. **Say first how it shall feel, in time**: "a wolf takes four seconds and a tenth of his health", "a level takes ten minutes", "the horse is half an hour's money". Then find the numbers that give it.
2. **One curve for each thing that grows, and everything else is a multiple of it.** Prices in beasts felled, harm in shares of a hero's health, health in blows. Change the curve and all stays in place.
3. **All numbers in tables, none in the code.** Balancing is editing a row.
4. **A bot plays it before Robin does**, on 16 seeds, and prints a table that is laid beside the last one.
5. **One change at a time.** And when the bot meets a wall, look at the bot first.
6. **Reward, do not punish** (Robin). The unprepared one is the plain case; to prepare gives something. No meters that drain, no wear, no repairs, nothing that slows him for being tired or wet.
7. **Everything is the best at something**, or it goes.
8. **What no hand has felt is a first setting**, and is told as one.

## Good starting shapes

| Thing | Shape | Began from |
| --- | --- | --- |
| health of a hero | straight up | 115 + 26 a level |
| weapons, health of beasts, xp, gold | the same share more each level | 5 to 6 percent a level: twice as much every 13 levels |
| blows for one ordinary foe | slowly up | 3 at the start, 5 at 10, 15 at the end, while his skills reach more at once |
| armour | what comes through = 1 / (1 + armour / K), K growing with the foe's level | each point adds the same to how long he lives; never reaches all |
| critical | 5 % at first, 60 % at the most, 1.5 to 2 times | |
| a level's difference | 4 % each way | felt at three, hard at eight |
| rarity | weights 70, 22, 7, 1; strength 1, 1.05, 1.1, 1.16 and one more line of gifts each | with 1, 1.35, 1.8, 2.4 one lucky find outlived three levels (Drok) |
| upgrades | each step dearer, each adds the same | |

`genres/rpg/rules.mjs` holds all of these as twenty short functions, with a script that plays them.

## How a fight's size is read

- **Blows to kill** (Skargard, a wooden sword / iron): farmer 5 / 3, wolf 5 / 3, boar 7 / 4. A new weapon is felt when it saves a whole blow. From 4.2 to 4.0 nobody notices.
- **Blows to fall** (Skargard): a farmer's eleven, an axeman's six, a wolf's five, the great bear's three.
- **Seconds**: a small foe 2 to 5, a hard one 8 to 15, a boss 75 to 110; in a shooter under one (two balls 0.4 s apart for a common man).
- **A chapter's best piece** beats its first by about two blows, and the next chapter's first is a little better than this one's best.
- **All weapons side by side**, by distance or by foe, seconds to fell it. Of fourteen guns one was best at every distance and one at none; two barrels did less than one at 12 m (Shooter, `tools/guns.mjs` there). Print it from the third weapon on.

## Luck

- **Baseline, range, seed**: every roll is a base and a span, from a stream with a number. The same seed gives the same day. Then a fault can be played again.
- **Promise something in the end**: a counter that makes the next one sure (a piece after 28 beasts, a miss at the forge that warms).
- **Rewards for choosing, not for luck** (Robin, 2026-11-04). Luck decides which; what he did decides whether.
- "Variation, not deprivation, and not power": what is rolled changes how it plays, not whether he can (from his notes on old online games).

## Money

1. How much does an hour give, at each stage? 2. What is the best thing he wants then, and how many hours should it be? 3. What takes money away every hour? Only then the prices.
- Selling back pays a tenth to an eighth. At a fifth nothing had a price (Zite, and the tables in `genres/rpg/`).
- There is always one great wish in sight, and he can say how far it is.
- Seven of ten foes drop a little; a chest that fills by the real clock (20 minutes) brings him back (Drok).
- "Two or three jobs for a simple car" was worked out on a job of 1.5 km, and the board offered 3 km ones: read three real offers against three real prices (MrDriver).

## Pace

- Something new each ten minutes at first, each fifteen later: a place, a foe, a tool, a word. Print the longest dry stretch.
- The first level, tool or win within two minutes.
- A person needs 1.6 to 3 times the bot's time (Drok: 16 and 30 minutes; Shooter: two to three times).
- What drags is the middle. Shorten it by numbers before adding to it.
- **Nothing that can be skipped is long.** "It only takes like 5 min to clear a level": a level's length is what it asks for, not how wide it is (Shooter).

## A bot worth believing

- It presses only what a player can press, and has a hand's delay: 0.25 to 0.35 s.
- It has a skill from 0 to 1: the share of told blows it steps aside for. Always print at least 0, 0.35 and 0.7. **The shape to look for**: the careless one wins a third of the time, the middling one mostly, the good one nearly always. When all of them win every time, as in most first drafts, the foes' harm is too low before their number is (`concepts/examples/first-night.json`: blows of 14 gave 16 of 16 at every skill, blows of 21 gave 6, 13, 15, 15).
- It plays sensibly: drinks, buys, wears, goes home. A wizard "fell 55 times" with 24 flasks in the bag (Zite).
- It says why it fell and what it carried.
- Beside the one that wants to win there is one that wanders (`testing/playing.md`).
- **Not from one kind of run**: near fighters fell by the hundred in the first run of `genres/rpg/check.mjs`; the cause was that the bot never ran up to a thrower. The table was right about the bot and wrong about the game.

## When he says

| He says | Look at, in this order |
| --- | --- |
| "too hard", "swarmed" | how many strike at once, how fast they wake, then their harm, last their health |
| "too easy" | whether standing still wins; then the time between their blows |
| "boring", "a chore" | blows to kill, the way between foes, the sound; then something new |
| "slow" | the feet, the time from press to effect, menus between; only then xp |
| "unfair" | was it told, could it be seen from there, was the picture the same as the rule |
| "it does nothing" | the change is under a whole blow, or he was not told |
| "confusing" | two things look alike, or one thing has two names |

One lever for each: write beside the table which row answers which feeling. In Skargard's 2D fights one number (`MEN.dmg`) made all men harder or milder; in the tables here it is `CURVE.hit`.

## Testing it by script

A `check` that refuses broken tables (a name twice, a thing nobody drops, a level with nothing new, prices that fall), then a `play` that prints time, falls, money and dry stretches by stage. Under a minute, so that it is run after every change.
`genres/rpg/check.mjs` is one to copy from. Keep its last output in the game's `docs/`, with the date.
