/* Scenes: test scenes inside the real game, one a thing one wants to try: index.html?scene=wolves. A scene says what it needs and the
   game is begun with that (Game.fresh); its save is left alone. H opens one board with every scene and everything one may change while
   it runs (RELEASE.admin). tools/smoke.js opens each scene and presses every chip, so a scene that no longer works is found at once.
   A new scene is a row here; a new thing to change is a chip in sections() and a line in act(). */
var Scenes = (function () {
  var now = '', opt = { map: true, frame: false }, NONE = { foes: [], goal: null };
  var LIST = {
    start: { t: 'The game', tip: 'as it begins for the player', o: {} },
    walk: { t: 'Empty land', tip: 'nothing here: how does he handle?', o: { kind: 'flat', hour: 11, foes: [], goal: null } },
    boar: { t: 'A boar', tip: 'one boar, near', o: { hour: 14, foes: [{ body: 'boar', at: 'near' }], goal: null } },
    wolves: { t: 'Three wolves', tip: 'at dusk, in the open', o: { hour: 18.6, foes: [{ body: 'wolf', count: 3, at: 'near' }], goal: null } },
    men: { t: 'Four men', tip: 'two strike at a time, two wait', o: { hour: 12, foes: [{ body: 'man', count: 4, at: 'near' }], goal: null } },
    deer: { t: 'Deer', tip: 'shy: they flee', o: { hour: 8, foes: [{ body: 'deer', count: 4, at: 'near' }], goal: null } },
    camp: { t: 'The fire at night', tip: 'light in the dark', o: { hour: 23, stand: true, place: 'camp', foes: [], goal: null } },
    evening: { t: 'The shore at evening', tip: 'long shadows, gold light, the sea', o: { hour: 18.4, stand: true, place: 'shore', foes: [], goal: null } },
    snow: { t: 'Snow', o: { kind: 'snow', hour: 10, foes: [{ body: 'wolf', count: 2, at: 'round' }], goal: null } },
    forest: { t: 'Dark forest', o: { kind: 'dark_forest', hour: 9, foes: [{ body: 'boar', count: 2, at: 'round' }], goal: null } },
    autumn: { t: 'Autumn', o: { kind: 'autumn', hour: 16.5, foes: [{ body: 'deer', count: 3, at: 'round' }], goal: null } },
    desert: { t: 'Desert', o: { kind: 'desert', hour: 15, foes: [{ body: 'man', count: 2, at: 'round' }], goal: null } },
    many: { t: 'Forty at once', tip: 'for the frame time', o: { hour: 12, foes: [{ body: 'deer', count: 20, at: 'near' }, { body: 'boar', count: 12, at: 'near' }, { body: 'wolf', count: 8, at: 'near' }], goal: null } }
  };
  function begin(name) { now = LIST[name] ? name : 'start'; var o = LIST[now].o, p = {}, k; for (k in o) p[k] = o[k]; Game.fresh(p); }
  function chip(id, t, on, tip) { return { id: id, t: t, on: !!on, tip: tip || '' }; }
  function sections(D) {
    var R = D.rules, h = D.hour(), lands = Object.keys(World.KINDS);
    return [
      { head: 'Scenes', rows: [{ label: '', chips: Object.keys(LIST).map(function (k) { return chip('scene:' + k, LIST[k].t, now === k, LIST[k].tip || ''); }) }] },
      { head: 'The land', rows: [{ label: 'Kind', chips: lands.map(function (k) { return chip('kind:' + k, k.replace('_', ' '), D.world.kind === k); }) },
        { label: 'Hour', chips: [5, 8, 12, 16, 18.5, 19.5, 20.5, 23].map(function (q) { return chip('hour:' + q, Sun.clock(q), Math.abs(h - q) < 0.3); }).concat([chip('stand', 'the sun stands still', D.still())]) }] },
      { head: 'The hero', rows: [{ label: 'Weapon', chips: Idea.WEAPONS.map(function (k) { return chip('weapon:' + k, k, (R.hero.weapon || 'axe') === k); }).concat([chip('shield', 'shield', R.hero.shield)]) }, { label: 'Do', chips: [chip('heal', 'heal'), chip('safe', 'cannot be hurt', D.safe()), chip('wood', 'five wood'), chip('fell', 'fall down')] }] },
      { head: 'Others', rows: [{ label: 'Bring', chips: Object.keys(R.foes).map(function (k) { return chip('add:' + k, 'a ' + k); }).concat([chip('clear', 'send all away')]) }, { label: 'Goal', chips: [chip('win', 'won now'), chip('lose', 'lost now')] }] },
      { head: 'To see', rows: [{ label: 'Show', chips: [chip('map', 'little map', opt.map), chip('known', 'the whole map'), chip('frame', 'frame time', opt.frame)] }] }
    ];
  }
  function act(id, D) {
    var q = id.split(':'), v = q[1], R = D.rules; switch (q[0]) {
      case 'scene': begin(v); Admin.close(); break;
      case 'kind': Game.fresh({ kind: v, foes: NONE.foes, goal: null, hour: D.hour() }); break;
      case 'hour': D.hour(+v); break; case 'stand': D.still(!D.still()); break;
      case 'weapon': R.hero.weapon = v; break; case 'shield': R.hero.shield = !R.hero.shield; break;
      case 'heal': D.hero.hp = D.hero.max; break; case 'safe': D.safe(!D.safe()); break; case 'wood': D.bag.wood = (D.bag.wood || 0) + 5; break; case 'fell': D.safe(false); D.hit(9999); Admin.close(); break;
      case 'add': D.bring(v); break; case 'clear': D.foes.list.length = 0; D.foes.rows = []; break;
      case 'win': D.finish('won'); Admin.close(); break; case 'lose': D.finish('lost'); Admin.close(); break;
      case 'map': opt.map = !opt.map; break; case 'known': WorldMap.all(); Admin.close(); WorldMap.toggle(); break; case 'frame': opt.frame = !opt.frame; break;
      default: return false;
    } return true;
  }
  return { LIST: LIST, begin: begin, sections: sections, act: act, opt: opt, now: function () { return now; } };
})();
