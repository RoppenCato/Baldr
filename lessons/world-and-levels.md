# Mistakes: the world, levels, people, quests

The rule first, then what happened (the game). How it is done well: `craft/level-design.md`, `craft/building.md`, `craft/story.md`.

## Ways through

- **Settle the narrowest way a walker fits through before the first house is drawn: 1.2 m**, with nothing standing in the first step inside. Doors of a metre with a table behind them: no foe and no bot ever entered a house, and every test was green (Shooter). Five men stood half a minute in a doorway (Skargard).
- **A test walks a man through every door of every level, both ways.** The way-finder went to the nearest place it could reach and never said "no way": nine doors nobody could pass (Shooter).
- **Turned corners eat doors.** The round end of a wall closed gates, stairs and tower doors down to 0.15 m (Skargard).
- **A new place is ridden, climbed and walked before it is shown**, each kind of thing in it from the front, the side and behind. Looked at from its gate a skate park was fine; Robin found five faults in a minute: a statue on the pyramid, a tree on a ramp, a hop at every step (MrDriver).
- **Every lock is tried: shut that one, open the rest, ask whether both its sides can be reached.** Three could be walked round (Shooter, `test/locks.test.js` there).
- **Anything that looks climbable is climbable**, or it looks different. A fence was 5 cm higher than the jump (Shooter).
- **Where the picture is higher than the rules, climb it and shoot at its top.** With one crate he stood inside the hill (Shooter).
- **One function says where a thing may stand, and everything that is scattered asks it.** "There are lampposts in the streets" (Robin, 2026-11-20, MrDriver): each lamp knew its own road and not the next.
- **A lift back to safety goes to the main net of ways**, never to the nearest stub (MrDriver).
- **A place with things in the way needs a way-finder for a tap**, from the first rock on. A bot stood 70 minutes in a notch (Drok).

## Traps

- **Every place one can jump, drop or climb into has a way out, with the doors locked as they are at that moment.** A bot that walks never finds these: it cleared the circus time and again, and Robin climbed the seats, jumped a wall and sat behind the curtain with every door shut (2026-12-30, Shooter). `tools/stuck.mjs` there takes every place, jump, drop and ladder in a minute; it found six more in nine levels. The cures: a bolt on the inside of a gate, a ladder back up, or the scene begins when he gets in.
- **What opens a thing stands beside it**, in sight of it, with a sign. The rope of a curtain hung 60 m behind him and only a line of text said so (Shooter).
- **Nobody can hurt the boss before his door opens; if he does, the fight begins.** (Shooter)
- **What can take him somewhere can bring him back.** Dead on another island he woke far from his boat (Skargard: she drifts in to him).
- **Every edge of water has a way up**, also at walls, piers and ice.
- **Before a place is called a trap, trace the game that failed there**, a line every few seconds. The bot walked to and fro between two goals, one above the other (Shooter).
- **What is slower than what holds it stays held for good.** Grass braked more than the car could pull (MrDriver).

## Fullness

- **Count the empty stretches.** Minutes of sea with nothing in it; then something to meet about every 300 m (Skargard). Shooter's `tools/walk.mjs` walks each level's way and names where there is no man, no thing, no cover.
- **Large through things in the way, not through distance.**
- **A long open line is a danger, not an emptiness**: rifles shot across a lake at 68 m and the bot died on the first bridge every time (Shooter). Something stands in it, or no long gun at its end.
- **Places of one kind differ by what is done in them.** The shops of a city looked alike and none had a sign (Skargard).
- **Paths lead somewhere.** Paths to nowhere in the wild were taken away (Robin, 2026-12-28, Skargard).
- **Look for what never came.** Hares, a shoal, a rumour: count that everything written was met once in the test runs.

## What is hidden

- **It may be hard to reach, never hard to recognise.** "In the trunk", in a hotel with six trunks (Shooter). The use key opens it, and it shows.
- **A clue is judged at its real distance, in its real weather.** The swimmer's bubbles were four white dots from the roof (Shooter).
- **What he must take or use is drawn, and shines while it can be used, before any line speaks of it.** The words led to a winch's handle that no one had drawn: E answered to a bare wall. "I couldnt tell if there was something to loot, i just looted it" (Robin, 2026-12-30, Shooter). A stand-in may be plain, never unseen; a list of every thing E answers to, each looked at once, finds the rest.

## Quests and people

- **A quest is walked by its words alone before Robin gets it.** Sent to a shop that did not sell the thing, to a man asleep behind a shut door, to a place with no sign: no word said why (Skargard).
- **What it gives makes sense**: a skill, a way, a dish, one thing worth having. Not ten arrows (Robin, 2026-12-29).
- **What a quest needs can be had when it is given**, in this season and this part of the world.
- **Rewards are for choosing, not for luck.** A guard that gave mana only when it was hit gave nothing to him who dodged well (Robin, 2026-11-04, Zite). The guide says what each choice gives, with the real numbers.
- **How he is guided is settled in the first questions, with the date.** It was argued four times (Survival).
- **An offer is made by whom he has met or can see.** "!" from people he had never been near stood on the map (Skargard).
- **Workplaces have their prompt and their word**: a clamp, a furnace, an anvil said nothing (Skargard).

## Levels as data

- **What is special to one place lies in that place's file, and a made-up place proves it.** Two towns had crept into the code; Robin: "the system needs to be separated from the maps so that any maps can be used" (2026-11-20, MrDriver). A test reads the code for their names.
- **One checked door reads them all, says in plain words what is wrong, and fills in what is left out.**
- **A generator keeps the old place until the new one is whole.**
- **After the land has moved, everything on it is set on its ground again**, by the same script, every time (Skargard).
- **What may one day move or be hit begins in the rules, not in the picture.** Flamingos baked into the ground had to come out again to fly (MrDriver).
- **Before a new kind of ground, ask which old one it is.** A marsh is a sea with a great many islands (MrDriver).
