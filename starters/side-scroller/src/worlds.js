/* WORLDS: the kinds of place, one row each: colours in plain daylight, what the strips behind him are made of, what the ground and
   the ledges are, what grows, what floats in the air. An idea's `look` is laid over a row; `hour` turns the day (src/look.js).
   A place of the same sort (a swamp, a shore) is a new row; a new shape for one of its strips is a function in src/strips.js.
   A place of ANOTHER sort (a city, a ship, a cave) is a row with `build: 'name'` and ONE file of its own, src/name.js, with its line in
   index.html after src/ground.js. src/city.js is the example: how it begins (need, so that it loads in Node too) and how it ends:
   BUILDS.name = { ... }, with these, of which all but `paint` may be left out:
     strips   { word: paint(sheet, P, R, base) }: words the row's far, mid, near and front may use (front: see FRONT in src/strips.js)
     plan(stage, seed)        what stands where, from the map alone; kept as G.plan. Load it in Node and test it
     paint(g, G, x0, x1)      from x0 to x1 all that holds his feet, once: ground, ledges, ladders, spikes, what stands on them
     behind(c, G, v)          what lives behind him, each picture; v is { p, cam, view, t, top, open }
     out(c, G, v)             the way out, instead of the standing stone (v.open: it is ready)
     won                      a sound of the place when it is won
   `grow: 'none'`: no grass. Its colours: P.tone('#...') gives any colour of the day the light of the hour. Loads in Node. */
var WORLDS = {
  meadow: { sky: '#4f9bd6', mist: '#d9ecf2', light: '#fff0c4', ground: '#6fa544', soil: '#7a5636', leaf: '#5c9a3e', stone: '#8f8d86', bark: '#6b4a30',
    far: 'hills', mid: 'groves', near: 'trees', tree: 'round', front: 'grass', ledge: 'earth', grow: 'grass', flowers: ['#f7e06a', '#f2f0ea', '#e2738f'], air: 'pollen', place: 'birds', step: 'step_grass' },
  desert: { sky: '#5fa8cf', mist: '#f6dcb0', light: '#ffe3a6', ground: '#e0b368', soil: '#b9793f', leaf: '#7f9150', stone: '#c58a58', bark: '#7d5a3c',
    far: 'mesas', mid: 'dunes', near: 'rocks', tree: 'thorn', front: 'dry', ledge: 'stone', grow: 'dry', flowers: ['#e87a5a'], air: 'dust', place: 'wind', step: 'step_sand' },
  snow: { sky: '#6d9ccb', mist: '#dfe9f4', light: '#fff2dc', ground: '#f3f8fd', soil: '#6d7f97', leaf: '#3f6b5c', stone: '#8494a8', bark: '#5a4a42',
    far: 'peaks', mid: 'groves', near: 'trees', tree: 'spruce', front: 'twigs', ledge: 'ice', grow: 'snow', flowers: [], air: 'snow', place: 'wind', step: 'step_snow' },
  dark_forest: { sky: '#3d6a78', mist: '#a9cdb9', light: '#f4ffc9', ground: '#4f7f48', soil: '#4a3b31', leaf: '#3b7350', stone: '#66716c', bark: '#4a3a30',
    far: 'trunks', mid: 'trunks', near: 'trunks', tree: 'round', front: 'leaves', ledge: 'wood', grow: 'fern', flowers: ['#d7c8f2', '#f3a65c'], air: 'fireflies', place: 'forest', step: 'step_grass' },
  city: { sky: '#6fa3d0', mist: '#cfd6ee', light: '#fff0cc', ground: '#a8584a', soil: '#6d6478', leaf: '#5f8a5c', stone: '#9a97a4', bark: '#6d5a50', build: 'city',
    far: 'skyline', mid: 'houses', near: 'gables', tree: 'round', front: 'pots', ledge: 'boards', grow: 'none', flowers: [], air: '', place: 'town', step: 'step_roof' }
};
var WORLDS_ALSO = { flat: 'meadow', hills: 'meadow', fields: 'meadow', valley: 'meadow', beach: 'desert', canyon: 'desert', sand: 'desert', winter: 'snow', mountain: 'snow', ice: 'snow', forest: 'dark_forest', wood: 'dark_forest', swamp: 'dark_forest', night: 'dark_forest', town: 'city', streets: 'city', roofs: 'city', rooftops: 'city' };
var BUILDS = {};                             /* filled by the files of the places that paint themselves */
if (typeof module !== 'undefined') module.exports = { WORLDS: WORLDS, ALSO: WORLDS_ALSO, BUILDS: BUILDS };
