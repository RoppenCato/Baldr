// Presses everything: opens each test scene in a browser nobody sees, presses every chip of its board and of the menu, plays a little of each, and tells
// what threw. A scene nobody has opened for a month breaks in silence without this (Skargard's tools/visual/scenesmoke.js).
//   node tools/smoke.js            every scene; a minute or so          node tools/smoke.js wolves,snow --port 5201 --shots C:/dir
const { open, args, sleep } = require('./browser.js'), o = args(), SKIP = /^(!again|saveFile|loadFile|errLog|frameLog|settings|skip|go|scene:|kind:)/;      /* files would be asked for or written; scenes and lands are gone through one by one */
(async () => {
  const b = await open({ size: o.size || '1280x720', port: o.port, browser: o.browser }); let bad = 0, pressed = 0;
  try {
    await b.go('?mute=1&scene=start'); const all = await b.ev('Object.keys(Scenes.LIST)'), lands = await b.ev('Object.keys(World.KINDS)'), names = o._[0] ? o._[0].split(',') : all;
    for (const s of names) {
      if (!all.includes(s)) { bad++; console.log('!! no scene ' + s + '; there are ' + all.join(', ')); continue; }
      await b.go('?mute=1&scene=' + s); const seen = b.errors.length; let n0 = 0, faults = [];
      const look = async what => { const l = await b.ev('Log.lines()'); if (l.length > n0) faults.push(what + ': ' + l.slice(n0).join(' | ').slice(0, 300)); n0 = l.length; };
      if (o.shots) { await sleep(900); await b.shot(o.shots + '/' + s + '.jpg'); }
      for (const [k, ms] of [['KeyD', 350], ['Space', 60], ['KeyJ', 60], ['KeyK', 250], ['KeyE', 60], ['KeyM', 60]]) { await b.key(k, true); await sleep(ms); await b.key(k, false); await sleep(120); await look('key ' + k); }
      const chips = await b.ev('Scenes.sections(Game.debug()).concat(Game.debug().menu()).reduce(function (a, s) { s.rows.forEach(function (r) { r.chips.forEach(function (q) { if (!q.plain) a.push(q.id); }); }); return a; }, [])');
      const ids = chips.filter(id => !SKIP.test(id)).concat(s === names[0] ? lands.map(k => 'kind:' + k) : []);
      for (const id of ids) { const threw = await b.ev('(function () { try { Admin.isOpen() || Admin.toggle("test"); Game.debug().act(' + JSON.stringify(id) + '); return ""; } catch (e) { return String(e.stack || e).split("\\n").slice(0, 2).join(" "); } })()'); if (threw) faults.push(id + ': ' + threw); pressed++; await sleep(id.startsWith('kind:') ? 700 : 55); await look(id); await b.ev('Admin.close(); WorldMap.close(); 0'); await sleep(15); await look(id); }
      const pageBad = b.errors.slice(seen); faults = faults.concat(pageBad); bad += faults.length; console.log((faults.length ? '!! ' : '   ') + s + ': ' + ids.length + ' chips pressed, ' + faults.length + ' faults' + (faults.length ? '\n   ' + faults.slice(0, 5).join('\n   ') : ''));
    }
    if (!o._[0]) {      /* light is no filter: the darks of the picture are as dark when the sun is low as at noon (a wash over everything lifted them by a third once) */
      const dark = async h => { await b.ev('Game.debug().hour(' + h + '); 0'); await sleep(400); const r = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
        return b.ev('(async function () { var im = new Image(); im.src = "data:image/jpeg;base64,' + r.data + '"; await im.decode(); var c = document.createElement("canvas"), g = c.getContext("2d"), d, l = [], i; c.width = 320; c.height = 180; g.drawImage(im, 0, 0, im.width * 0.78, im.height * 0.9, 0, 0, 320, 180); d = g.getImageData(0, 0, 320, 180).data; for (i = 0; i < d.length; i += 4) l.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]); l.sort(function (a, b) { return a - b; }); return Math.round(l[Math.floor(l.length / 50)]); })()'); };
      await b.go('?mute=1&scene=start'); await b.ev('var D = Game.debug(); D.foes.rows = []; D.foes.list.length = 0; D.still(true); 0'); await sleep(8500); const at = {}; for (const h of [12, 6, 17.5, 18.5]) at[h] = await dark(h);
      const up = Object.keys(at).filter(h => at[h] > at[12] + 5); if (up.length) bad++; console.log((up.length ? '!! ' : '   ') + 'light: the darkest fiftieth of the picture at noon ' + at[12] + ', at 6 ' + at[6] + ', at 17.5 ' + at[17.5] + ', at 18.5 ' + at[18.5] + ' (of 255): never lighter than at noon');
    }
  } catch (e) { bad++; console.log('!! ' + e.message); }
  console.log((bad ? bad + ' faults' : 'no faults') + ', ' + pressed + ' chips pressed; browsers left running: ' + await b.close()); process.exit(bad ? 1 : 0);
})();
