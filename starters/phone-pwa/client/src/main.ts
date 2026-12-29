import Phaser from 'phaser';
import * as rules from '../../rules/src/index.ts';
import { GameLog } from './game-log.ts';
import { IDEA, unknownInIdea } from './idea.ts';
import { COLORS, DESIGN_HEIGHT, DESIGN_WIDTH, RES } from './layout.ts';
import { LocalGame, TICK_MS } from './local-game.ts';
import { standing, tell } from './note.ts';
import { BootScene } from './scenes/BootScene.ts';
import { PlayScene } from './scenes/PlayScene.ts';
import { ThumbScene } from './scenes/ThumbScene.ts';
import { storageOrNull } from './settings.ts';
import { sounds } from './sound.ts';
import { keepCopy, watchForNewer } from './update.ts';

const log = new GameLog(IDEA.name);
log.attach(window);
log.note(`build ${__BUILT__}${__OFFLINE__ ? '' : ', online only'}`);
const unknown = unknownInIdea();
if (unknown.length) log.note(`data/game.json: not known to this starter: ${unknown.join(', ')}`);

const query = new URLSearchParams(location.search);
/** ?drive=1: the page's own clock is stopped and time moves only when a script says so. */
const drive = query.get('drive') === '1';

// The save, or a new game. The holder keeps the state and calls the rules; the scenes only ask it.
// ?seed=tide starts a fresh game on that seed and keeps nothing, for a script that wants the same game every time.
const seed = query.get('seed');
const storage = seed ? null : storageOrNull();
const saved = LocalGame.load(storage);
const holder = saved ?? LocalGame.create(storage, seed ?? undefined);
log.note(saved ? `loaded: on ${holder.me.space} with ${holder.me.gold}, seed ${holder.state.seed}` : `new game, seed ${holder.state.seed}`);

const phaser = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  // The canvas is the design size times RES, so shapes and words are sharp; the scenes zoom by RES (layout.ts, sharp).
  width: DESIGN_WIDTH * RES,
  height: DESIGN_HEIGHT * RES,
  backgroundColor: COLORS.sky,
  banner: false,
  disableContextMenu: true,
  // The design size fitted into the screen and centred: a phone fills it, a computer gets bands at the sides.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // Three fingers at once: one steers, one presses, one to spare.
  input: { activePointers: 3 },
  // The first scene starts on its own; the rest wait to be started.
  scene: [new BootScene({ log }), new PlayScene({ holder, log }), new ThumbScene()],
});

// The frame log: one write a frame, a line a second.
phaser.events.on(Phaser.Core.Events.STEP, (_time: number, delta: number) => log.frame(delta));

// The world ticks once a minute while the page is open, and when it comes back to the front.
const tick = (): void => {
  for (const e of holder.tick()) log.note(e.type === 'ticked' ? `tick ${e.ticks}` : e.type);
};
window.setInterval(tick, TICK_MS);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') tick();
});
window.addEventListener('pageshow', tick);

// Once he can play: keep a copy on this device, and listen for a newer build while he does.
void standing.then(() => keepCopy((line) => log.note(line)));
watchForNewer((take) => void tell('A new version is here.', 'Take it').then(take));

// Time by hand, for a script or a browser pane that is hidden or slow (Drok). The page's own clock runs until the play
// scene stands, since the loader works on the game's steps; from then on it is stopped, and dev.step(n) moves time by n
// frames of a sixtieth of a second, drawn. A picture taken then needs a step going on beside it: the page draws only when stepped.
let fake = 0;
function step(n = 1): void {
  if (!drive) throw new Error('dev.step needs ?drive=1 in the address');
  // The window coming to the front may have woken the clock.
  if (phaser.loop.running) phaser.loop.stop();
  for (let i = 0; i < n; i++) phaser.step((fake += 1000 / 60), 1000 / 60);
}
if (drive) {
  const stopWhenPlaying = (): void => {
    if (!phaser.scene.isActive('play')) return;
    phaser.events.off(Phaser.Core.Events.POST_STEP, stopWhenPlaying);
    phaser.loop.stop();
    fake = phaser.loop.now || performance.now();
  };
  phaser.events.on(Phaser.Core.Events.POST_STEP, stopWhenPlaying);
}
/** Is the game up, its pictures loaded? */
const ready = (): boolean => phaser.scene.isActive('play') || phaser.scene.isActive('thumbs');

// For the browser pane and scripts:
// window.dev.holder.actNow({ type: 'move', player: 'local', to: 'b1' }); window.dev.log.text(); window.dev.sounds.played
declare global {
  interface Window {
    dev: { holder: LocalGame; log: GameLog; phaser: Phaser.Game; rules: typeof rules; sounds: typeof sounds; built: string; ready: typeof ready; step: typeof step };
  }
}
window.dev = { holder, log, phaser, rules, sounds, built: __BUILT__, ready, step };
