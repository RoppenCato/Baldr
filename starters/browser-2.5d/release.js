/* RELEASE: the version and what this build shows. The dev build has the Admin board (logs, settings, frame skip); the published
   release build does not (the Pages workflow sets admin to false). Raise the version when a build goes to Robin or to friends.
   saveKey: the browser-storage key of the save; empty, it is made of the game's name in data/game.json. Every page opened from disk
   shares one storage, so two games must never have the same. */
var RELEASE = { version: 'dev 0.1', admin: true, saveKey: '' };
