/* Made by tools/idea.js from data/game.json: change that one. */
var IDEA = {
  "name": "Small Island",
  "line": "Alone on a small island, he gathers wood before dark, and two wolves have the same island for theirs.",
  "starter": "browser-2.5d",
  "view": "above",
  "world": {
    "kind": "meadow",
    "seed": 7,
    "hour": 10,
    "day_minutes": 16
  },
  "hero": {
    "name": "The hero",
    "weapon": "axe",
    "shield": true,
    "hp": 100,
    "tint": "#5f7d8c"
  },
  "can": [
    "strike",
    "guard",
    "dodge"
  ],
  "foes": [
    {
      "name": "Deer",
      "body": "deer",
      "count": 3,
      "again": 120,
      "at": "round"
    },
    {
      "name": "Boar",
      "body": "boar",
      "count": 2,
      "again": 90,
      "at": "round"
    },
    {
      "name": "Wolf",
      "body": "wolf",
      "count": 2,
      "again": 90,
      "at": "far"
    }
  ],
  "goal": {
    "kind": "gather",
    "what": "wood",
    "count": 12,
    "say": "Gather wood for the night",
    "won": "Enough to keep the fire until morning.",
    "lost": "The fire goes out."
  },
  "sound": {
    "music": "calm",
    "place": "meadow"
  }
};
