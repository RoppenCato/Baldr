# Other places a game can be played (pointers only, 2026-11-04)

Both starters are browser builds. Everything below is a wrapper round one of them, done later, and none of it changes
chapter 1. Say which is the aim in the brief, so the budgets and the input are chosen for it.

- **A phone app in the Play Store.** A Trusted Web Activity round the PWA (Bubblewrap, Google's tool) or Capacitor
  (the web build inside a native shell, with plugins for what the browser lacks). Keep the PWA installable first.
- **iOS.** Safari's PWA: no `BarcodeDetector` (a WASM decoder such as zxing-wasm instead), storage dropped after 7 days
  unused, manual install, sockets dropped in the background with no close event. Capacitor gives an App Store build
  from the same code; it needs a Mac and Apple's developer account (Robin's).
- **A desktop app (Windows, Mac).** Electron or Tauri round the browser build; Tauri is far smaller. Steam takes an
  Electron or Tauri build with Steamworks for achievements and the overlay; a Steam page and fee are Robin's.
- **Consoles.** Not reachable from a browser build without a publisher's SDK and a developer account (Nintendo, Sony,
  Microsoft). A game aimed there would be built in an engine with console exports (Godot, Unity); this template does not
  cover that, and says so honestly.
- **A computer browser only.** `browser-desktop.md`: a page played from disk or a local server, GitHub Pages for friends.

Rule for all of them: the game stays one codebase, phone or browser first, and the wrapper comes when the game is worth
wrapping.
