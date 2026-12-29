import Phaser from 'phaser';
import { COLORS, DESIGN_HEIGHT, DESIGN_WIDTH, hex, sharp } from '../layout.ts';
import { sounds } from '../sound.ts';
import { Early, Guard, Tell } from '../touch.ts';
import { anim, button, clip, floatUp, words } from '../view/pieces.ts';
import { Thumbs } from '../view/thumbs.ts';

// A practice yard, not a game: the five parts of touch.ts under two thumbs, so that they can be felt on a phone before a game is
// built on them. A game with no such handling deletes this file, view/thumbs.ts, touch.ts with its test, and the button
// "Thumbs" in PlayScene. The numbers are Drok's and Zite2's first guesses; no thumb has confirmed them.
const RUN = 215; // units a second: the screen's width in about two seconds, no slide, a dead stop
const SWING_MS = 420;
const LANDS_MS = 120;
const REACH = 96;
const WINDUP_MS = 900;
const REST_MS = 1500;
const BLOW_REACH = 120;
const FIELD = { left: 34, right: DESIGN_WIDTH - 34, top: 170, bottom: 640 };

export class ThumbScene extends Phaser.Scene {
  /** For a test: what the last blows and swings came to. */
  readonly count = { hit: 0, blocked: 0, hurt: 0, missed: 0 };
  private thumbs!: Thumbs;
  private readonly press = new Early();
  private readonly guard = new Guard();
  private readonly tell = new Tell();
  private hero!: Phaser.GameObjects.Sprite;
  private foe!: Phaser.GameObjects.Sprite;
  private mark!: Phaser.GameObjects.Text;
  private shield!: Phaser.GameObjects.Graphics;
  private score!: Phaser.GameObjects.Text;
  private way: 's' | 'e' | 'n' = 's';
  private swingAt = -Infinity;
  private landed = true;
  private blowAt = 0;
  private restUntil = 0;

  constructor() {
    super({ key: 'thumbs' });
  }

  create(): void {
    sharp(this);
    this.add.image(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2, 'ground').setDisplaySize(DESIGN_WIDTH, DESIGN_HEIGHT).setTint(hex(COLORS.ground));
    words(this, 206, 92, 'Slide a thumb to walk. A tap on GUARD holds it up for a moment, a hold until you lift.', 16, COLORS.onGround, 360);
    this.score = words(this, 206, 138, '', 16, COLORS.onGround);
    this.shield = this.add.graphics().setDepth(901);
    this.foe = this.add.sprite(206, 330, 'things').setDepth(330);
    this.hero = this.add.sprite(206, 540, 'things').setScale(0.72);
    this.mark = words(this, 206, 0, '!', 44, '#ffdd57').setStroke(COLORS.dark, 7).setDepth(902);

    this.thumbs = new Thumbs(this, { free: (_x, y) => y > 120 });
    this.thumbs.button(338, 756, 46, 'HIT', () => this.press.press(this.time.now));
    this.thumbs.button(236, 812, 40, 'GUARD', () => this.guard.down(this.time.now), () => this.guard.up(this.time.now));
    button(this, 62, 36, 92, 'Back', () => this.scene.start('play'));
    this.guard.letGo();
    this.tell.stop();
    this.swingAt = -Infinity;
    this.restUntil = this.time.now + REST_MS;
    this.foe.play(anim(this, clip('foe/stand'), 700, true));
  }

  override update(now: number, delta: number): void {
    this.walk(now, Math.min(delta, 50) / 1000);
    this.swing(now);
    this.foeActs(now);
    this.thumbs.draw();
    const { x, y } = this.hero;
    this.hero.setDepth(y);
    this.shield.clear();
    if (this.guard.on(now)) this.shield.lineStyle(6, hex(COLORS.light), 0.95).strokeEllipse(x, y - 34, 74, 92);
    this.score.setText(`hits ${this.count.hit}   guarded ${this.count.blocked}   hurt ${this.count.hurt}`);
  }

  private walk(now: number, dt: number): void {
    const { pad } = this.thumbs;
    const swinging = now < this.swingAt + SWING_MS;
    // A raised guard plants his feet; a swing does not.
    const going = (pad.x || pad.y) && !this.guard.on(now);
    if (going) {
      this.hero.x = Phaser.Math.Clamp(this.hero.x + pad.x * RUN * dt, FIELD.left, FIELD.right);
      this.hero.y = Phaser.Math.Clamp(this.hero.y + pad.y * RUN * dt, FIELD.top, FIELD.bottom);
      this.way = Math.abs(pad.x) > Math.abs(pad.y) ? 'e' : pad.y > 0 ? 's' : 'n';
      if (this.way === 'e') this.hero.setFlipX(pad.x < 0);
    }
    if (swinging) return;
    const run = { s: clip('hero/run/s'), e: clip('hero/run/e'), n: clip('hero/run/n') }[this.way];
    this.hero.play(going ? anim(this, run, 360, true) : anim(this, clip('hero/stand'), 900, true), true);
  }

  private swing(now: number): void {
    // Pressed a moment before he can: kept, and it comes by itself.
    if (this.press.take(now, now >= this.swingAt + SWING_MS)) {
      this.swingAt = now;
      this.landed = false;
      const near = this.distance() < REACH * 1.3;
      if (near) this.way = Math.abs(this.foe.x - this.hero.x) > Math.abs(this.foe.y - this.hero.y) ? 'e' : this.foe.y > this.hero.y ? 's' : 'n';
      if (near && this.way === 'e') this.hero.setFlipX(this.foe.x < this.hero.x);
      const strike = { s: clip('hero/strike/s'), e: clip('hero/strike/e'), n: clip('hero/strike/n') }[this.way];
      this.hero.play(anim(this, strike, SWING_MS));
      sounds.play('swing');
    }
    if (this.landed || now < this.swingAt + LANDS_MS) return;
    this.landed = true;
    if (this.distance() > REACH) return;
    this.count.hit += 1;
    sounds.play('hit');
    floatUp(this, this.foe.x, this.foe.y - 90, 'hit', '#ffffff');
    // Struck: it is pressed together for a moment. It does not lose its own blow: that is what the guard is for.
    this.tweens.add({ targets: this.foe, scaleX: { from: 1.12, to: 1 }, scaleY: { from: 0.86, to: 1 }, duration: 160 });
  }

  /** It winds up for as long as the tell shows, and strikes when the tell is over. */
  private foeActs(now: number): void {
    const winding = this.tell.on(now);
    this.mark.setVisible(winding).setPosition(this.foe.x, this.foe.y - 128 - 6 * this.tell.share(now));
    if (winding) this.foe.setTint(0xffe08a);
    else this.foe.clearTint();
    if (this.blowAt && now >= this.blowAt) {
      this.blowAt = 0;
      this.restUntil = now + REST_MS;
      if (this.distance() > BLOW_REACH) this.count.missed += 1;
      else if (this.guard.on(now)) {
        this.count.blocked += 1;
        sounds.play('block');
        floatUp(this, this.hero.x, this.hero.y - 80, 'guarded', COLORS.light);
      } else {
        this.count.hurt += 1;
        sounds.play('hurt');
        floatUp(this, this.hero.x, this.hero.y - 80, 'ouch', '#ff9a8b');
        this.tweens.add({ targets: this.hero, scaleX: { from: 0.82, to: 0.72 }, scaleY: { from: 0.6, to: 0.72 }, duration: 180 });
      }
    } else if (!this.blowAt && now >= this.restUntil) {
      this.tell.start(now, WINDUP_MS);
      this.blowAt = now + WINDUP_MS;
      sounds.play('warn');
      this.foe.play(anim(this, clip('foe/blow'), WINDUP_MS + 250)).chain(anim(this, clip('foe/stand'), 700, true));
    }
  }

  private distance(): number {
    return Math.hypot(this.foe.x - this.hero.x, this.foe.y - this.hero.y);
  }
}
