# Mistakes: the screen, the hand, the words on it

The rule first, then what happened (the game). How a good interface is made: `craft/interface.md`.

## The hand

- **Movement wins over every animation, at once.** A swing or a blow taken froze the hero for half a second while the thumb pushed: "make them handle much better" (Robin, 2026-11-06, Zite2). A swing cut short still lands if it reaches.
- **A held control lets go when that finger lifts, not when it slides off its disc**; left and right are one pad the thumb slides across, not two buttons (Zite2).
- **A press a little too early is kept** (0.32 s before a stroke in Skargard, 0.12 s before a landing in FapleGlory), and a press acts in the frame it comes.
- **Keys are dropped when the window loses the keyboard**, or he walks on by himself (Skargard, FapleGlory). A button let go while the picture was dark went on striking (Skargard): what is up is read, not remembered.
- **A button changes the state from the state, never from what the screen last drew.** Two quick presses on "+" counted once (Drok).
- **One press too many must not cost.** After the last line one more E began the same talk again; a press sold his only axe two kilometres from home. A short pause after a talk; a merchant sells back what he bought today at the same price (Skargard).
- **When several things could take E, the one he looks at wins**, and before that whoever has something to say to him, **but only when he has turned to that one**. "Pull the grass" came before the man with a "!" over his head; then a woman with a "!" answered for the pot he stood looking into (Skargard).
- **The use key needs an open way to the thing.** "Sleep" and "Open" were offered through the wall of a house (Skargard).
- **A button on a layer that lets presses through must ask for its own** (`pointer-events: auto`). One never took a tap for a month, while `button.click()` in the tests worked each time. Press at its place; `document.elementFromPoint` there must be the button (MrDriver).
- **Before two ways of doing a thing go on a switch, ask whether both can work at once.** Tap and stick did (Robin, 2026-11-20, Drok).
- **A new move is tried with every weapon and in both hands' states.** A rune loosed with both buttons could never be loosed with a spear, whose throw has the same buttons (Skargard).
- **Look with the mouse in screen points** (`screen_relative` in Godot), so it is as quick in every size of window.
- **A browser keeps some keys**: Mouse 4 goes back, Ctrl+S saves, Ctrl+W shuts the tab and cannot be refused. Refuse what can be, ask before leaving, and give crouch a key that is not Ctrl (Shooter).
- **In a browser the mouse is asked for first, then the whole screen, and again every third of a second for some seconds.** Asked for the other way round the mouse was refused, and every level began behind "Click to play" (Shooter; mine, from the code, still to be judged on his computer).

## Signs over things

- **Placed every frame, after the eye has moved, on whole points of the screen.** Twelve times a second it shook (Skargard, twice); on whole units of the field it trembled against the walker (Drok). Look at it walking, not standing.
- **Never on a face or on him.** Prompts stood on people's chests and on his own back (Skargard). Low by the hand's slots, or above the head.
- **Nothing behind the eye gets a sign** (`Camera3D.is_position_behind` in Godot).
- **Look at a thing hung on a figure with another figure close by**: a monster's bar lay across his face (Drok). Two bars that mean different things never share a colour and a size.
- **A place's name does not lie over the place.** The banner covered what it named: high in the picture, under the buttons (Drok).
- **Nine "!" at once are none.** Small quests call only from near by (Skargard).

## Boards and pages

- **A layout is settled by a hand, not by a question.** One play moved health and skills to the middle at the bottom, after a questionnaire had put them elsewhere (Drok). Build it fast, expect it to move.
- **When a board covers part of the picture, the eye's middle is the middle of what is left** (Drok: he stood under his own health).
- **Text has a budget of letters for each box**, tried at phone size in the real font (Zite). Letters laid out for 1080 points are tiny at 1440: lay out by the window's height, and look at 1920 by 1080 too, where things peeped out behind boards (Skargard).
- **News waits until the board is shut.** A new recipe learnt at a chest passed unseen behind it (Skargard).
- **What opens stands there whole at once.** The map covered everything and uncovered it again, a moment late each time (Robin's report, 2026-12-29, Skargard).
- **A few things on a phone's screen; change them about, do not list them all.** The shops overwhelmed him (Robin, 2026-11-03, Zite).
- **A list taller than the screen starts at its top.** A column centred in its box lost its title on a phone. Centre by the first and last things' own "auto" margins (MrDriver).
- **What comes sliding in moves; it never begins unseen** (opacity 0): where animations do not run, the page stays empty (MrDriver).
- **A class put on `<body>` never begins a rule by itself, and shared names ("row") stay inside their own part.** The stick's rule laid every board's rows over its buttons: "i cant click anything" (Robin, 2026-11-10, MrDriver). An id is searched for before it is used.
- **After a change to the style, open everything that lies over the picture once**: the scope, the map, each page. A rule for menus filled the scope's glass, and Robin asked for a scope he had had for four days (Shooter).
- **Of three ideas for the menus, one is made of what he already likes in the game.** A paper menu picked from a still was "awful" the hour all seven pages stood in it (Shooter).

## Words

- **A place is named only when it can be seen or has a sign.** Sentences sent him to places he had never seen, for 3.5 s in the middle of a fight; he got lost (Shooter). A hint spoke of smoke that cannot be seen from there; one sent him two seas south for what he did not need (Skargard). Walk each hint as it is written.
- **A line stands as long as it takes to read** (4 s at the least, 0.07 s a letter), at the side.
- **A key is told of when it is first of use, in every way into the game.** Who began at chapter 2 was told no key at all, and the key that commands his men was told of nowhere (Skargard).
- **A button is named after where it leads, a thing by what makes it different** (Shooter: "Continue" led elsewhere; a rifle's name said nothing of its scope).
- **Words written for one place are tied to that place.** "The train went on without you" was read by all who fell off a cliff (Shooter).
- **Placeholder lines are marked and counted**, or they stay (Survival: `LORE?` in the code).
