// The kinds of land. A new one is a new row: copy the nearest, change it, and name it in data/game.json as world.kind.
// Colours are as the eye should see them in full light. `trees`: [which, share of all]; which ones there are stands in src/view/trees.js.
//   hills    metres the land swings          bumps  smaller unevenness          rim     how it ends: up in hills (+) or down in the sea (-)
//   woods    how much of it is under trees   stones how many                    grass   how much, 0 to 1, and how long in metres
//   pond     a water beside the road         mist   metres until half is mist   flowers colours, or none      shore the ground by the water

const DAY = { sun: '#fff0d2', shade: '#8fb0dc', bounce: '#7d8a4a', skyTop: '#3f82cf', skyLow: '#cfe4f2', mistColour: '#c4dbea' };

export const WORLDS = {
  meadow: { ...DAY, say: 'a wide green meadow with groves, a pond and hills round it',
    ground: '#769a3c', dry: '#b0a84c', earth: '#8b6a45', rock: '#8f8d84', leaf: '#5f9430', bark: '#6d5a46',
    hills: 5.5, bumps: 0.5, rim: 24, far: 11, woods: 0.42, trees: [['oak', 0.62], ['birch', 0.38]], bushes: 60, stones: 60, grass: 1, long: 0.42,
      flowers: ['#f5f1e2', '#f0c63c', '#8a6fd0'], pond: 1, mist: 760, hum: 'meadow' },
  forest: { ...DAY, say: 'spruce and birch, moss and stones', sun: '#ffeccb', skyLow: '#c5dbe2', mistColour: '#a9c4c4',
    ground: '#5d8434', dry: '#8c8a42', earth: '#6f553a', rock: '#7f8379', leaf: '#3f6f3a', bark: '#5c4a3b',
    hills: 7, bumps: 0.8, rim: 30, far: 13, woods: 0.62, trees: [['spruce', 0.72], ['birch', 0.28]], bushes: 90, stones: 110, grass: 0.75, long: 0.34,
      flowers: ['#eef0e6', '#b9a5e0'], pond: 1, mist: 260, hum: 'forest' },
  dark_forest: { ...DAY, say: 'old spruce close together, mist between the trunks', sun: '#ffd7a0', shade: '#6d86a8', bounce: '#4c5638', skyTop: '#4f6d8c',
    skyLow: '#a8b9b8', mistColour: '#7f9794',
    ground: '#4a6630', dry: '#6e6a38', earth: '#4f3f2f', rock: '#666a64', leaf: '#2c5335', bark: '#46392f',
    hills: 8, bumps: 1, rim: 32, far: 14, woods: 0.78, trees: [['spruce', 0.86], ['dead', 0.14]], bushes: 60, stones: 130, grass: 0.55, long: 0.3,
      flowers: ['#d9e4dc'], pond: 1, mist: 95, hum: 'forest' },
  snow: { ...DAY, say: 'snow over everything, spruce, a frozen light', sun: '#ffe2c0', shade: '#93afe0', bounce: '#9fb2cc', skyTop: '#5788c4',
    skyLow: '#dfe9f2', mistColour: '#cfdcea',
    ground: '#eef3fa', dry: '#d9e2ee', earth: '#a99a8c', rock: '#7d8590', shore: '#d5dee8', leaf: '#3c5f4c', bark: '#59493d', white: 1,
    hills: 8, bumps: 0.7, rim: 38, far: 14, woods: 0.5, trees: [['spruce', 1]], bushes: 0, stones: 110, grass: 0.10, long: 0.3, flowers: null, pond: 1, ice: 1,
      mist: 240, hum: 'wind' },
  desert: { ...DAY, say: 'sand and red rock, dry bushes, heat', sun: '#fff0cf', shade: '#a9b4cc', bounce: '#c29a62', skyTop: '#4b8bc9', skyLow: '#f0dfc0',
    mistColour: '#ecd9b6',
    ground: '#dcb377', dry: '#e6c691', earth: '#c0905a', rock: '#a8623f', shore: '#cfa468', leaf: '#8f9350', bark: '#8a6a4a',
    hills: 7, bumps: 0.35, rim: 30, far: 12, woods: 0.22, trees: [['thorn', 0.6], ['cactus', 0.4]], bushes: 80, stones: 170, grass: 0.09, long: 0.36,
      flowers: null, pond: 0, mist: 480, hum: 'desert' },
  isle: { ...DAY, say: 'a green island with beaches and the sea all round', skyLow: '#d6ecf4', mistColour: '#c6e2ee',
    ground: '#74a03a', dry: '#b0ad4c', earth: '#e2cd9a', rock: '#98958a', shore: '#ecdcae', leaf: '#5d9a3a', bark: '#7a6550',
    hills: 6, bumps: 0.5, rim: -16, far: 12, woods: 0.44, trees: [['palm', 0.3], ['oak', 0.7]], bushes: 60, stones: 70, grass: 0.9, long: 0.4,
      flowers: ['#f7e9f0', '#f07f6a', '#f4d04a'], pond: 0, sea: 1, mist: 640, hum: 'shore' },
  flat: { ...DAY, say: 'flat grass with nothing on it, for trying things out',
    ground: '#7a9c40', dry: '#a3a54c', earth: '#8b6a45', rock: '#8f8d84', leaf: '#5f9430', bark: '#6d5a46',
    hills: 0, bumps: 0, rim: 10, far: 0, woods: 0, trees: [['oak', 1]], bushes: 0, stones: 0, grass: 0.8, long: 0.2, flowers: null, pond: 0, mist: 520, hum: 'meadow' },
};
/** What people may write instead. */
export const ALSO = {
  field: 'meadow', vale: 'meadow', valley: 'meadow', plain: 'meadow', plains: 'meadow', grass: 'meadow', wood: 'forest', woods: 'forest', winter: 'snow',
  ice: 'snow', sand: 'desert', dunes: 'desert', island: 'isle', beach: 'isle', arena: 'flat', empty: 'flat', swamp: 'dark_forest', night_forest: 'dark_forest'
};

/* The day: what the hour does to the light, laid over the world's own colours. [hour, how high the sun stands (degrees), its strength, its colour's share, the colour, the sky's own light, how much night] */
export const HOURS = [
  [0, -30, 0.00, 1, '#8fb0ff', 0.30, 1.0], [4.4, -8, 0.0, 1, '#8fa8ff', 0.34, 0.92], [5.6, 2.5, 0.75, 1, '#ff9a5a', 0.55, 0.35],
    [7.2, 14, 1.9, 0.75, '#ffc98a', 0.85, 0], [10, 38, 2.9, 0.2, '#fff0d8', 1.0, 0], [13, 50, 3.1, 0, '#fff4e0', 1.05, 0],
  [16, 32, 2.9, 0.35, '#ffe2b0', 0.98, 0], [17.5, 18, 2.6, 0.75, '#ffc27a', 0.86, 0], [19, 7, 1.8, 1, '#ff9a55', 0.68, 0.04],
    [20.2, 0.5, 0.55, 1, '#ff7a4a', 0.50, 0.38], [21.4, -9, 0.0, 1, '#8fa8ff', 0.36, 0.9], [24, -30, 0.0, 1, '#8fb0ff', 0.30, 1.0]];
