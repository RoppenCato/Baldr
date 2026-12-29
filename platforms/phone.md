# On a phone

One or two thumbs, short sittings, a link instead of a shop. In the browser, installed like an app (a PWA): Phaser for 2D, three.js for 3D. Android with Chrome first ("if it's easier we can do Android only to start", Robin, 2026-10-31). Not for a game that needs a keyboard, exact aim or a long sitting.

## His phone is the measure

- **412 by 915 points, upright.** Judge there, at full size, and on its side (915 by 412) if the game is played so. The browser draws up to three points for each: cap it at 2.
- **Nothing to press is smaller than a thumb: 44 points**, with 8 between (the gap is mine). What is pressed often lies in the lower third; nothing important under the thumbs or behind the camera's hole (`env(safe-area-inset-top)`).
- **A press answers within a frame**: it squashes and pops with a tick (Robin, 2026-11-01), and buzzes where the phone allows (`navigator.vibrate`, Android only).
- **Letters 16 points at least**, few words. Sun on the glass: strong contrast.

## Thumbs

- **A pad may be big in effect and small to the eye.** The driving pad (MrDriver, from Robin's own trials, 2026-11-05): half the screen wide, at the left, the middle or the right as he sets it; height is speed in rows, sideways steers; the rows hold the thumb a little past their edges, a new row clicks and buzzes, a ring sits under the thumb. A thumb that began on it may slide off and still steers; one that began outside does nothing. `starters/driving-3d/src/ui/controls.js`.
- **A figure in a world**: the left thumb moves him from wherever it lands, the right turns the eye; one large button for the blow, two or three smaller round it (`starters/web-3d`). Let the game help the aim: he turns to what is near and before him.
- **"You cant gas and steer at the same time"** (Robin, 2026-11-04): whatever must be done together may not need the same thumb.
- Take the browser's own gestures away: `touch-action: none` on the game, no zoom, no pull to reload (`overscroll-behavior: none`), no long-press menu.
- **Keep the pointer's id** for each thumb (`pointerId`), and let go of all on `pointercancel` and when the page is hidden.

## Lying in the pocket

- **Hidden means stopped**: on `visibilitychange` pause, save, still the music. The phone may close the page at any time after that.
- The screen stays lit while he plays: `navigator.wakeLock.request('screen')`, asked again when the page is back (not tried).
- Sound starts in the first touch; long songs: `engines/three.md`, "Traps".
- **Installing**: Chrome gives `beforeinstallprompt`; keep it and show our own button "Install". It needs a manifest with icons of 192 and 512 points, a service worker and HTTPS. On the same Wi-Fi without HTTPS the game plays but does not install.
- Without the net it must still start: `globPatterns` names every kind of file (`platforms/online.md`, "The old page that stays").

## What it may cost

| | Budget | From |
| --- | --- | --- |
| First load | under 3 MB with art and sound; the rest when it is needed | Zite |
| Script | Phaser 1.4 MB (360 kB packed), three.js 650 kB (170 kB packed) | |
| Music | under 2.5 MB a loop | Zite |
| 3D picture | 1.4 to 1.7 million triangles, few materials, one shadow map | MrDriver |
| Pictures a second | 60 on his, 30 on a weak one, picked by itself in three levels | `starters/driving-3d/src/view/quality.js` |

A hot phone slows itself down after some minutes: play ten, not one, before a number is believed (mine).

## How it is tried

1. The tests in Node, the build, the pane at 412 by 915 (its mobile preset), a hidden browser for smoothness.
2. **His phone at home**: `npm run dev` prints `http://192.168.x.x:<port>/` (the server has `host: true`). Same Wi-Fi; Windows may ask once whether Node may be reached: his yes. The link lives only while the server runs.
3. **Away**: the page online (`platforms/online.md`).
4. A phone has no console: **a button "Log and frames" in the settings** shows and saves what it drew, how fast, and every error. `modules/report` lets him say what is wrong and sends the picture with it when he is home.
5. Tell him exactly what to tap.

## A Godot game

Not tried by us. In the order to try it:

1. **Stream it** from the computer at home (`platforms/online.md`, 3). Nothing changes in the game but larger letters and a gamepad.
2. **An app.** `node C:\dev\Baldr\tools\doctor.mjs --for phone` says what is missing (export templates, Java 17, the Android SDK; Godot 4.8 fetches the last two itself: Project, Setup Android Build; the licences are his to accept). Then `node tools/publish.mjs --to zip --as android --build`, and `adb install the.apk` with "USB debugging" on, or the file opened on the phone.
   In the project: `renderer/rendering_method.mobile="mobile"`, textures for phones (`rendering/textures/vram_compression/import_etc2_astc=true`), thumbs from `InputEventScreenTouch` and `InputEventScreenDrag` or Godot 4.8's own `VirtualJoystick`, shown when `DisplayServer.is_touchscreen_available()`.
   Expect to halve the picture: no fog volumes, no SSAO, 8 lights a mesh, shorter views, fewer figures.
3. The browser export: slowest and simplest on a phone. Only for a small game.

A game meant for the phone from the start is not made in Godot (`engines/README.md`).

## iPhone

Later, if at all: installing by hand from the share menu, saves dropped after 7 days unused, no buzz, sound and sockets shut in the background without a word (`platforms/stores.md`).
