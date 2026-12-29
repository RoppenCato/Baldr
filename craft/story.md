# Quests, people and words

Who owns the words, the canon, and how lines are handed over: `communication/lore-director.md`. What went wrong before: `lessons/world-and-levels.md`, under "Quests and people".

## The rules that matter most

1. **One large wish carries the game, in one sentence he could say himself.** Get off the island. Find who burned the farm. Be the one who opens the last gate.
2. **A quest is a nudge towards something worth doing anyway**: build a bow, cross the sea. Few, short, overarching (Robin, 2026-12-28).
3. **Beside them small ones that are counted**, so that he meets every system once: hunt three, bring five.
4. **Every quest gives something, and it makes sense** (Robin, 2026-12-29): a skill, a recipe, a way, one thing worth having, the story one step on. Never ten arrows, and never asking for them.
5. **Less text.** Say half, then take away a third. In Skargard a third of all words went, and nobody missed them.
6. **Help is asked for**: first a nudge, then a push, then nearly the answer. A hint about what is done is not shown.
7. **People say what they want and what they believe, not what the player shall do.**
8. **Nobody explains the game.** Keys and rules belong to the interface.

## The sizes that worked

| What | Number |
| --- | --- |
| a quest's name | 2 to 4 words |
| its page | one or two sentences, about 18 words (it was 60) |
| hints | three a quest, 10 words each |
| a line | under 130 letters |
| lines before he may do something again | three |
| large quests open at once | three at most |
| small ones open | five at most |
| counted | 3 to 5 for beasts that fight back, 5 to 10 for things to gather; 10 to 40 in a grinder |
| shown at the side | those he follows, five at most |

## A thread that carries

- **A chapter** = an arrival, a need, two or three things that can be done in any order, a door out that he opens himself. It ends with something he has made or won, not with a film.
- **Each step teaches one thing** and is worth doing once: shelter, a tool, a hunt, a fight, a journey.
- **The beginning is slow and brings one thing at a time** (Robin, 2026-10-14). The first minute: he can move, something is in sight, something lies near.
- **Write it as a table first**: what he does, who asks, where, what must be there, what he has after it, what it opens. Read it from below: can each be done with what stands above?
- **What moves it on is an event in the world** ("the bow is made", "he has landed"), not a page read. Then doing it early counts too.
- **He may do things in the wrong order.** Whoever comes with the thing already in his bag is told so.

## Quests as data

`id, name, page, hints[3], who, asks_when, steps [ {kind: talk|bring|fell|make|reach|build, what, count, where} ], gives, opens, lines{ask, wait, done}`

One runner reads them all. A new quest is a row. It keeps only what is done and how many.

## People

- **Three lines make a person**: what he does all day, what he wants, how he speaks. The smith answers with half a sentence; the widow counts everything.
- **Situations before stories.** Lines by situation: first meeting, waiting, thanks, morning, night, rain, after a raid, when you are hurt, when someone has died. Two to four of each. That is what makes a village alive.
- **They remember three things about him**: whether they have met, what he did for them, the worst thing he did.
- **They speak to each other**, and stop when he comes.
- **Rumours**: half true, about things that exist, before he can see them. True ones only after.
- **Names** from a pool a region; none that begins like another in the same village.

## Story without words

A house with one bed too many; a grave with fresh flowers; a boat that waits. Place three such things for every page of text. A look back at a changed place says more than a thanks: the burnt roof is mended when he comes home.

## Tone

Set in one sentence with him at the start, with one thing it is not ("real Viking age, not a fairy tale"). Real games and books are for how it feels; all names, people and phrases are our own. A dark thing is told plainly, once.
Spoken words, voices made by a program, need his yes first; a grunt, a laugh and a hum are enough for most (not tried in our games).

## Faults we made, and what mended them

| What | Mend |
| --- | --- |
| Placeholder lines by the programmer stayed for ten days and were called bad | a Lore Director as soon as people speak, or the page above as a brief |
| No goals at all, "subtle": he did not know what the game was | overarching quests with hints on request |
| Checklists with counts for the story's own steps | what was said and what needs doing, in words |
| A quest asked for what could not be had in that season | each step is tried in each season and start |
| Nine "!" in one village | from afar one for all, near each his own |
| A line named what he had never seen | a place is named when it can be seen or has a sign |
| He finished it before he was asked, and it hung | events count from the start |

## Testing it by script

1. **The table read by a script**: each thing asked for can be had somewhere he can reach by then; each quest gives something; none waits for itself.
2. **Played through by the keys**, in order; then in the wrong order; then with everything in the bag from the start.
3. **Every line with the longest word in every slot**; letters counted; none said twice in a row.
4. **Saved and loaded in the middle of each step.**
5. **By its words alone**: someone who has not seen the table reads the page and the first hint, and says where he would go.
