import Phaser from 'phaser';
import { full, type GameEvent } from '../../../rules/src/index.ts';
import type { GameLog } from '../game-log.ts';
import { IDEA } from '../idea.ts';
import { COLORS, DESIGN_HEIGHT, DESIGN_WIDTH, hex, sharp } from '../layout.ts';
import type { LocalGame } from '../local-game.ts';
import { openSavePanel } from '../save-panel.ts';
import { settings, storageOrNull } from '../settings.ts';
import { sounds } from '../sound.ts';
import { anim, button, clip, floatUp, frame, ms, words } from '../view/pieces.ts';

const SQUARE = 104;
const GAP = 14;
const BOARD_TOP = 236;
const MIDDLE = DESIGN_WIDTH / 2;
/** A square he cannot step to from here: half way to the ground's colour. */
const FAR = Phaser.Display.Color.ObjectToColor(Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(COLORS.ground), Phaser.Display.Color.ValueToColor(COLORS.leaf), 100, 45)).color;

interface Square {
  back: Phaser.GameObjects.Graphics;
  coins: Phaser.GameObjects.Image;
}

/**
 * The one screen: the game's name, the small board to tap, a hint line and the buttons. A tap becomes an intent for the
 * holder; what the rules answer (moved, won, rejected) is drawn from the events, never guessed here.
 */
export class PlayScene extends Phaser.Scene {
  private readonly holder: LocalGame;
  private readonly log: GameLog;
  // Made anew in create(), which runs again each time he comes back from another scene.
  private squares!: Map<string, Square>;
  private hero!: Phaser.GameObjects.Sprite;
  private gold!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private left = 0;

  constructor(o: { holder: LocalGame; log: GameLog }) {
    super({ key: 'play' });
    this.holder = o.holder;
    this.log = o.log;
  }

  create(): void {
    sharp(this);
    const { state } = this.holder;
    this.add.image(MIDDLE, DESIGN_HEIGHT / 2, 'ground').setDisplaySize(DESIGN_WIDTH, DESIGN_HEIGHT).setTint(hex(COLORS.ground));
    this.add.graphics().fillStyle(hex(COLORS.sky)).fillRect(0, 0, DESIGN_WIDTH, 172).fillEllipse(MIDDLE, 172, DESIGN_WIDTH * 1.25, 44, 64);
    words(this, MIDDLE, 44, IDEA.name, 32, COLORS.onSky);
    words(this, MIDDLE, 102, IDEA.line, 16, COLORS.onSky, 360).setFontStyle('600');
    this.gold = words(this, MIDDLE, 164, '', 22, COLORS.count);

    const spaces = Object.values(state.board.spaces);
    const columns = Math.max(...spaces.map((s) => s.col)) + 1;
    this.left = (DESIGN_WIDTH - (columns * SQUARE + (columns - 1) * GAP)) / 2 + SQUARE / 2;
    this.squares = new Map();
    for (const space of spaces) {
      const { x, y } = this.centre(space.id);
      const back = this.add.graphics({ x, y });
      const coins = this.add.image(x, y + 10, 'things', frame('coins')).setScale(0.9);
      this.squares.set(space.id, { back, coins });
      this.add.zone(x, y, SQUARE + GAP, SQUARE + GAP).setInteractive().on('pointerdown', () => this.tap(space.id));
    }

    const at = this.centre(this.holder.me.space);
    this.hero = this.add.sprite(at.x, at.y + 36, 'things').setScale(0.72);
    this.stand();

    this.hint = words(this, MIDDLE, 624, '', 18, COLORS.onGround, 350);
    this.say(state.won ? IDEA.won : IDEA.say);

    const [a, b, c] = [76, 206, 336];
    button(this, a, 740, 118, 'New game', () => {
      this.holder.reset();
      location.reload();
    });
    button(this, b, 740, 118, 'Thumbs', () => this.scene.start('thumbs'));
    button(this, c, 740, 118, 'Save', () => {
      const storage = storageOrNull();
      if (storage) openSavePanel({ save: this.holder.text(), slug: this.log.slug, storage, note: (line) => this.log.note(line) });
    });
    button(this, a, 800, 118, 'Log', () => this.log.download());
    const effects = button(this, b, 800, 118, '', () => {
      settings.set({ fewerEffects: !settings.get().fewerEffects });
      label();
    });
    const sound = button(this, c, 800, 118, '', () => {
      settings.set({ mute: !settings.get().mute });
      label();
    });
    const label = (): void => {
      effects.setText(`Effects: ${settings.get().fewerEffects ? 'few' : 'all'}`);
      sound.setText(`Sound: ${settings.get().mute ? 'off' : 'on'}`);
    };
    label();
    // Which build he has: the first question when something is wrong on his phone.
    words(this, MIDDLE, 868, `Build ${__BUILT__.slice(0, 16).replace('T', ' ')}`, 13, COLORS.onGround).setAlpha(0.7);
    this.refresh();
  }

  /** A square tapped: it answers the finger at once, then the rules are asked. */
  private tap(to: string): void {
    const { back } = this.squares.get(to)!;
    this.tweens.add({ targets: back, scale: { from: 0.93, to: 1 }, duration: ms(140), ease: 'Back.easeOut' });
    void this.holder.act({ type: 'move', player: this.holder.player, to }).then((events) => this.show(events));
  }

  /** Draw what the rules said. */
  private show(events: GameEvent[]): void {
    for (const e of events) {
      if (e.type === 'moved') {
        this.walk(e.from, e.to);
        sounds.play('step');
        const { x, y } = this.centre(e.to);
        if (e.found) {
          this.time.delayedCall(ms(200), () => {
            sounds.play('coins');
            floatUp(this, x, y - 30, `+${e.found}`, COLORS.light);
          });
        }
        this.say(e.found ? `${e.found} ${IDEA.what} there.` : 'Nothing there yet: it has just been searched.');
        this.log.note(`moved ${e.from} to ${e.to}, found ${e.found}`);
      } else if (e.type === 'won') {
        sounds.play('won');
        this.say(IDEA.won);
        this.log.note(`won with ${e.gold} in ${e.moves} steps`);
      } else if (e.type === 'rejected') {
        sounds.play('no');
        this.say(`No: ${e.reason}.`);
        this.log.note(`rejected: ${e.reason}`);
      }
    }
    this.refresh();
  }

  private walk(from: string, to: string): void {
    const a = this.centre(from);
    const b = this.centre(to);
    const run = b.x !== a.x ? clip('hero/run/e') : b.y > a.y ? clip('hero/run/s') : clip('hero/run/n');
    // The sheet has him going right; going left is the same picture turned over.
    this.hero.setFlipX(b.x < a.x).play(anim(this, run, 360, true));
    this.tweens.killTweensOf(this.hero);
    this.tweens.add({ targets: this.hero, x: b.x, y: b.y + 36, duration: ms(260), ease: 'Sine.easeInOut', onComplete: () => this.stand() });
  }

  private stand(): void {
    this.hero.setFlipX(false).play(anim(this, clip('hero/stand'), 900, true));
  }

  /** The numbers and the squares as the state has them now. */
  private refresh(): void {
    const { state, me } = this.holder;
    this.gold.setText(`${me.gold} of ${state.goal} ${IDEA.what}`);
    const near = state.won ? [] : state.board.spaces[me.space]!.links;
    for (const [id, { back, coins }] of this.squares) {
      const reach = near.includes(id);
      const half = SQUARE / 2;
      back.clear();
      back.fillStyle(hex(COLORS.dark), 0.22).fillRoundedRect(-half, -half + 5, SQUARE, SQUARE, 20);
      back.fillStyle(reach ? hex(COLORS.leaf) : FAR).fillRoundedRect(-half, -half, SQUARE, SQUARE, 20);
      if (reach) back.lineStyle(3, 0xffffff, 0.9).strokeRoundedRect(-half, -half, SQUARE, SQUARE, 20);
      coins.setVisible(full(state, id) && id !== me.space).setAlpha(reach ? 1 : 0.75);
    }
  }

  private say(text: string): void {
    this.hint.setText(text);
  }

  private centre(id: string): { x: number; y: number } {
    const { col, row } = this.holder.state.board.spaces[id]!;
    return { x: this.left + col * (SQUARE + GAP), y: BOARD_TOP + SQUARE / 2 + row * (SQUARE + GAP) };
  }
}
