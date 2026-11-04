/* RELEASE: the version and what this build shows. The dev build has the Admin board (logs, settings, frame skip); the published
   release build does not (the Pages workflow sets admin to false). Raise the version when a build goes to Robin or to friends.
   saveKey: the browser-storage key of the save, one per game (two games on the same origin must not share one). */
var RELEASE = { name: 'Game', version: 'dev 0.1', admin: true, saveKey: 'game.save' };
