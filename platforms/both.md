# One game on a computer and a phone

One code, one link: three.js (`starters/web-3d`, `starters/driving-3d`) or Phaser (`starters/phone-pwa`); in 2D also plain canvas (`starters/side-scroller`, `starters/small-2d`). Read this first, then of `platforms/computer.md` and `platforms/phone.md` what the work needs.

## What to design for first

**The phone's thumbs and the computer's screen** (mine). Thumbs are the narrower gate: a game that plays well with one stick and three buttons plays well on keys, seldom the other way round. The picture is judged on the big screen, for what is poor there is only smaller on the phone.

- **The loop fits both sittings**: something is done in five minutes, and an hour is not dull.
- **Nothing needs exact aim, many keys at once, or small text.** Where the computer has eight powers on eight keys, the phone shows the four that matter now.
- When the two pull apart, Robin says which is first. Write it in the brief.

## Input: many hands, one wish

**Keys, mouse, thumbs and gamepad all write the same small wish; the game never knows which it was.**

```js
wish = { move: {x, y}, look: {x, y}, run: false, strike: false, guard: false, dodge: false, jump: false, use: false }
```

- Move is a length and a heading, not four keys: a stick gives half speed for nothing.
- **The last thing touched decides what is shown**: a key pressed, the thumbs' buttons go and the hints say "E"; the glass touched, they come back. Never by the name of the device: laptops have touch screens, tablets have keyboards.
- A press lasts until the rules have seen it: a tap between two steps is otherwise lost.
- On the phone the game turns him to what is near when he strikes; on the computer he looks where the mouse looks.

## Layout: three shapes, not one shrunk

| Shape | Told by | What moves |
| --- | --- | --- |
| Upright | higher than wide | the world above, the thumbs' band below; boards fill the screen, one at a time |
| On its side, small | lower than 500 points (mine) | thumbs in both lower corners, words along the top edge |
| Wide | the rest | boards at the sides, the middle free, more seen at once |

- By the window's shape, asked anew at each `resize`: phones are turned, windows are pulled.
- **The lens by the shape**: upright shows only fifteen degrees to each side with a lens made for wide (MrDriver). Open it (70 or 75 degrees high; mine, not tried) and stand farther back; what he should see lies before him, not beside.
- Sizes from one number (`--u`, the smaller side divided by a hundred), a slider over it.
- Try 412 by 915, 915 by 412, 1600 by 900, 3440 by 1440 after every change of the interface.

## The picture: three levels, picked by itself

High, medium, low, from the real time of the pictures and not from the device's name. Rules and numbers: `engines/three.md`, "What it can carry"; the code: `starters/driving-3d/src/view/quality.js`.

- **The levels differ in how much, never in what**: grass, shadows, how far, the size of the picture. Foes, traps and marks are the same in all, or two players play two games.
- `?q=high|medium|low` for tests; the choice also in the settings.
- **Budget by the weaker, spend on the stronger.** The first load is the phone's (3 MB); finer models and pictures are fetched when the level is high.
- A town or a large world: say how large its file is before he waits for it (a town centre 0.3 to 1.5 MB, a whole city 2 to 6 MB, MrDriver).

## Saves and the two devices

Each device and address has its own (`platforms/online.md`, "Saves"). A button that carries the save over belongs in the first version he plays on both.

## Playing together, if the game wants it

A later chapter, not a rewrite, when this is kept from the first day (Zite):

- The rules know nothing of the screen; the client sends intents, the rules answer.
- One owner for each piece of the world; the server throws every die that matters.
- Every action has an id made by the client; a repeat gets the same answer. What comes twice or out of turn is refused with a reason.
- Deadlines are times, not countdowns. A turn that runs out is played by itself; the world goes on when somebody drops out.
- On joining the whole state with its version, then only changes.
- One owner a region of the world, so that it can move from Robin's computer to a host later.

How the server is reached: `platforms/online.md`, "Friends in the same world". The research behind it lies in Zite (`C:\dev\Zite\Game Developer\docs\coop-research.md`).

## Tried on both, each time

The tests; the four sizes; a round played with thumbs in the pane and one with keys in a hidden browser; then the page online on his phone and on the computer. What was tried on one only is said so.
