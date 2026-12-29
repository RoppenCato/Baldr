// The kinds of world (`world.kind` in the idea): each a whole colour key, what stands there, what drifts in the air, how a step sounds, what one hears there (bed) and its music (song).
// Any colour of it is laid over from the idea's `look`. far: the layers behind, from the farthest; k: what they are made of (far.js).
// block: what bars the way seen from above; low: what grows about the feet; air: what drifts by (air.js).
export const PLACES = {
  meadow: {
    sky: ['#63b4e4', '#b4def0', '#fbeecb'], light: '#fff0bf', shadow: '#2c4a78', ink: '#33261c', mist: '#d8ecdf', ground: ['#8cc152', '#74ab49', '#a9d267'], earth: ['#b07a4a', '#855537'],
    leaf: ['#5fa744', '#3f8443'], trunk: '#7d5638', stone: '#aaa596', accent: '#e8503a', sun: { x: 0.74, y: 0.2 },
    far: [{ k: 'mountains', c: '#9cc3da' }, { k: 'hills', c: '#93c3a0' }, { k: 'woods', c: '#6fa869' }], block: ['tree', 'tree', 'bush', 'rock'], low: ['tuft', 'tuft', 'flower', 'pebble'], air: 'petals', step: 'step_grass', bed: 'world/weather/leaves', song: 'calm_day', top: 'grass',
  },
  dark_forest: {
    sky: ['#33566a', '#6b9a94', '#cfe0b4'], light: '#f1edb0', shadow: '#152f4c', ink: '#1d1d22', mist: '#8fb3a2', ground: ['#587f46', '#44683f', '#74984d'], earth: ['#7a5a41', '#553d31'],
    leaf: ['#3f7a4a', '#285a45'], trunk: '#5a4535', stone: '#87918a', accent: '#f2a23c', sun: { x: 0.5, y: 0.16 },
    far: [{ k: 'pines', c: '#7fa79c' }, { k: 'pines', c: '#55837a' }, { k: 'pines', c: '#35604f' }], block: ['pine', 'pine', 'tree', 'rock', 'stump'], low: ['tuft', 'fern', 'shroom', 'pebble'], air: 'fireflies', step: 'step_grass', bed: 'world/weather/leaves', song: 'calm_dusk', top: 'moss',
  },
  desert: {
    sky: ['#4aa3cf', '#f3d9a4', '#fbe9c0'], light: '#fff0c0', shadow: '#6b4668', ink: '#40261c', mist: '#f6dcae', ground: ['#e6c07c', '#d6a964', '#f2d596'], earth: ['#c98a50', '#9b603c'],
    leaf: ['#7fa354', '#58824c'], trunk: '#9a6a43', stone: '#c99a70', accent: '#1f8f8a', sun: { x: 0.68, y: 0.17 },
    far: [{ k: 'mesas', c: '#e0a982' }, { k: 'dunes', c: '#e9bd84' }, { k: 'dunes', c: '#dba463' }], block: ['cactus', 'rock', 'rock', 'palm'], low: ['pebble', 'pebble', 'dry', 'bone'], air: 'dust', step: 'step_sand', bed: 'world/weather/wind', song: 'calm_fields', top: 'sand',
  },
  snow: {
    sky: ['#6fa6d6', '#c3dff0', '#fdeadd'], light: '#fff6e2', shadow: '#4766a8', ink: '#2a2c3a', mist: '#dcebf6', ground: ['#eef5fb', '#d6e5f3', '#ffffff'], earth: ['#8b7f86', '#655c6b'],
    leaf: ['#4f8a72', '#33665f'], trunk: '#6a5044', stone: '#a9b6c6', accent: '#d8453a', sun: { x: 0.7, y: 0.24 },
    far: [{ k: 'mountains', c: '#a5bfdc', snow: true }, { k: 'pines', c: '#94b3c9' }, { k: 'pines', c: '#6a94a8' }], block: ['snowpine', 'snowpine', 'snowrock', 'stump'], low: ['drift', 'drift', 'dry', 'pebble'], air: 'snow', step: 'step_snow', bed: 'world/weather/snowfield', song: 'calm_snow', top: 'snow',
  },
  city: {
    sky: ['#5a86c8', '#f0b99a', '#ffe0ac'], light: '#ffe6b0', shadow: '#33407a', ink: '#25222e', mist: '#f0cfb4', ground: ['#9a9ca6', '#898b98', '#abacb2'], earth: ['#6f6a78', '#524d5e'],
    leaf: ['#6aa257', '#457d50'], trunk: '#6d5142', stone: '#b7ada4', accent: '#f2b632', sun: { x: 0.3, y: 0.3 },
    far: [{ k: 'city', c: '#b9a7bd' }, { k: 'city', c: '#8f86a8' }, { k: 'city', c: '#675f88' }], block: ['crate', 'barrel', 'tree', 'crate', 'lamp'], low: ['pebble', 'crack', 'leaf'], air: 'leaves', step: 'step_cobble', bed: 'world/places/street', song: 'calm_town', top: 'paving',
  },
  workshop: {
    sky: ['#5b4538', '#7c5d46', '#a67c56'], light: '#ffdf9e', shadow: '#2f2440', ink: '#241a18', mist: '#c19a6c', ground: ['#a67c52', '#94693f', '#b98d5f'], earth: ['#74543c', '#553b2c'],
    leaf: ['#6f8f56', '#4e7048'], trunk: '#7b5536', stone: '#8d8a8c', accent: '#e8622c', sun: { x: 0.5, y: 0.3 }, indoor: true,
    far: [{ k: 'wall', c: '#8a6647' }, { k: 'shelves', c: '#6a4a36' }], block: ['crate', 'barrel', 'crate', 'shelf'], low: ['shaving', 'nail'], air: 'motes', step: 'step_wood', bed: 'world/places/warm_room', song: 'calm_village', top: 'planks',
  },
  dungeon: {
    sky: ['#1f2438', '#343a54', '#5a5670'], light: '#ffcf8a', shadow: '#141a35', ink: '#15131c', mist: '#4a4a66', ground: ['#6d6a78', '#5b5868', '#7e7a86'], earth: ['#5d5868', '#403c50'],
    leaf: ['#57806a', '#3a6156'], trunk: '#6a4f3f', stone: '#8a8796', accent: '#f29a3a', sun: { x: 0.5, y: 0.25 }, indoor: true, dark: 0.45,
    far: [{ k: 'arches', c: '#3d3f58' }, { k: 'arches', c: '#2e2f46' }], block: ['wall'], low: ['crack', 'pebble', 'bone'], air: 'motes', step: 'step_stone', bed: 'world/places/deep_cave', song: 'calm_cave', top: 'stone',
  },
  sea: { // under the water
    sky: ['#7fe0e4', '#2f9fc4', '#17608f'], light: '#d8fff2', shadow: '#0f2f66', ink: '#10273a', mist: '#3aa6bf', ground: ['#dcc78e', '#c7af79', '#ecdca8'], earth: ['#a98a68', '#7b6459'],
    leaf: ['#3fae7c', '#2a8073'], trunk: '#7f6a58', stone: '#7f98a4', accent: '#ff7a5c', sun: { x: 0.5, y: 0.02 }, under: true,
    far: [{ k: 'reef', c: '#3f9fbd' }, { k: 'kelp', c: '#2f86a6' }, { k: 'reef', c: '#23698c' }], block: ['coral', 'coral', 'rock', 'kelp'], low: ['shell', 'pebble', 'weed'], air: 'bubbles', step: 'step_sand', bed: 'world/water/hull', song: 'calm_sea', top: 'sand',
  },
  space: {
    sky: ['#141334', '#35245c', '#7a3f7c'], light: '#ffe3c4', shadow: '#1c1a56', ink: '#17142a', mist: '#6d4a86', ground: ['#9a86a8', '#857394', '#b19cb8'], earth: ['#7a6488', '#574767'],
    leaf: ['#58c0a8', '#3a8f94'], trunk: '#7f6a9a', stone: '#a594b4', accent: '#ffb23e', sun: { x: 0.24, y: 0.22 }, stars: 1,
    far: [{ k: 'planet', c: '#c98aa6' }, { k: 'mesas', c: '#6e4a84' }, { k: 'dunes', c: '#584071' }], block: ['crystal', 'rock', 'crystal', 'rock'], low: ['pebble', 'pebble', 'crater'], air: 'motes', step: 'step_gravel', bed: 'world/weather/wind_rising', song: 'calm_night', top: 'stone',
  },
};
export const FONTS = {
  plain: '"Trebuchet MS", "Segoe UI", Roboto, system-ui, sans-serif',
  serif: 'Georgia, "Noto Serif", "Times New Roman", serif',
  narrow: 'Bahnschrift, "Roboto Condensed", "Arial Narrow", system-ui, sans-serif',
  heavy: '"Arial Black", "Segoe UI Black", "Roboto Black", Roboto, sans-serif',
};
