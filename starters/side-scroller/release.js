/* RELEASE: the version and what this build shows. name is set by Baldr when a game is made; saveKey must be the game's own (two games
   on one address must not share a save). admin: the logs in the menu; set it to false for a build that goes to other people. */
var RELEASE = { name: '{{GAME}}', version: '0.1', admin: true, saveKey: '{{GAME}}.save' };
if (typeof module !== 'undefined') module.exports = RELEASE;
