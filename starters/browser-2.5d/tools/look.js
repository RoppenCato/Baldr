// Looks at the game in a browser nobody sees (tools/browser.js): pictures, a run of real frames, and every error.
//   node tools/look.js --shot C:/dir/a.jpg                               the game as it begins, 1920x1080
//   node tools/look.js --scene wolves --size 3440x1440 --hour 18.4 --shot a.jpg --ev "Game.debug().go(900, 1200)" --wait 2
//   node tools/look.js --keys KeyD,ShiftLeft --seconds 4 --shot a.jpg     keys held for real seconds: the frame times, and where he is then
const { open, args, sleep } = require('./browser.js'), o = args();
(async () => {
  const b = await open({ size: o.size, port: o.port, browser: o.browser }); let bad = 0;
  try {
    await b.go('?mute=1' + (o.scene ? '&scene=' + o.scene : '')); if (o.hour) await b.ev('Game.debug().hour(' + Number(o.hour) + '); Game.debug().still(true); 0'); if (o.ev) console.log('ev', JSON.stringify(await b.ev(o.ev)));
    await sleep(1000 * Number(o.wait || 1.5));
    if (o.keys) {
      await b.ev('window.__f = []; (function t(n) { __f.push(n); requestAnimationFrame(t); })(performance.now()); 0'); for (const k of o.keys.split(',')) await b.key(k, true); await sleep(1000 * Number(o.seconds || 3));
      console.log(await b.ev('(function () { var d = [], i; for (i = 1; i < __f.length; i++) d.push(__f[i] - __f[i - 1]); d.sort(function (a, b) { return a - b; }); return d.length + " pictures, " + (1000 * d.length / (__f[__f.length - 1] - __f[0])).toFixed(0) + " a second; the middle one " + d[d.length >> 1].toFixed(1) + " ms, the slowest " + d[d.length - 1].toFixed(1); })()'));
    }
    if (o.shot) console.log('picture ' + await b.shot(o.shot)); if (o.keys) for (const k of o.keys.split(',')) await b.key(k, false); console.log(await b.ev('var D = Game.debug(); "hero " + Math.round(D.hero.x) + "," + Math.round(D.hero.y) + ", " + D.foes.list.length + " others, " + D.seen() + " things in sight"'));
    console.log((await b.ev('Log.frameLines().slice(-2).join("\\n")')) || ''); const e = b.errors.concat((await b.ev('Log.lines()')) || []); bad = e.length; console.log('errors ' + e.length + (e.length ? ':\n' + e.slice(0, 6).join('\n') : ''));
  } catch (e) { bad = 1; console.log('!! ' + e.message + '\n' + b.errors.slice(0, 5).join('\n')); }
  console.log('browsers left running: ' + await b.close()); process.exit(bad ? 1 : 0);
})();
