/* WORLDS: the kinds of place, one row each: colours in plain daylight, what the strips behind him are made of, what the ground and
   the ledges are, what grows, what floats in the air. An idea's `look` is laid over a row; `hour` turns the day (src/look.js).
   A new kind of place is a new row; a new shape for a strip is a function in src/strips.js. Loads in Node. */
var WORLDS = {
  meadow: { sky: '#4f9bd6', mist: '#d9ecf2', light: '#fff0c4', ground: '#6fa544', soil: '#7a5636', leaf: '#5c9a3e', stone: '#8f8d86', bark: '#6b4a30',
    far: 'hills', mid: 'groves', near: 'trees', tree: 'round', front: 'grass', ledge: 'earth', grow: 'grass', flowers: ['#f7e06a', '#f2f0ea', '#e2738f'], air: 'pollen', place: 'birds', step: 'step_grass' },
  desert: { sky: '#5fa8cf', mist: '#f6dcb0', light: '#ffe3a6', ground: '#e0b368', soil: '#b9793f', leaf: '#7f9150', stone: '#c58a58', bark: '#7d5a3c',
    far: 'mesas', mid: 'dunes', near: 'rocks', tree: 'thorn', front: 'dry', ledge: 'stone', grow: 'dry', flowers: ['#e87a5a'], air: 'dust', place: 'wind', step: 'step_sand' },
  snow: { sky: '#6d9ccb', mist: '#dfe9f4', light: '#fff2dc', ground: '#f3f8fd', soil: '#6d7f97', leaf: '#3f6b5c', stone: '#8494a8', bark: '#5a4a42',
    far: 'peaks', mid: 'groves', near: 'trees', tree: 'spruce', front: 'twigs', ledge: 'ice', grow: 'snow', flowers: [], air: 'snow', place: 'wind', step: 'step_snow' },
  dark_forest: { sky: '#3d6a78', mist: '#a9cdb9', light: '#f4ffc9', ground: '#4f7f48', soil: '#4a3b31', leaf: '#3b7350', stone: '#66716c', bark: '#4a3a30',
    far: 'trunks', mid: 'trunks', near: 'trunks', tree: 'round', front: 'leaves', ledge: 'wood', grow: 'fern', flowers: ['#d7c8f2', '#f3a65c'], air: 'fireflies', place: 'forest', step: 'step_grass' }
};
var WORLDS_ALSO = { flat: 'meadow', hills: 'meadow', fields: 'meadow', valley: 'meadow', beach: 'desert', canyon: 'desert', sand: 'desert', winter: 'snow', mountain: 'snow', ice: 'snow', forest: 'dark_forest', wood: 'dark_forest', swamp: 'dark_forest', night: 'dark_forest' };
if (typeof module !== 'undefined') module.exports = { WORLDS: WORLDS, ALSO: WORLDS_ALSO };
