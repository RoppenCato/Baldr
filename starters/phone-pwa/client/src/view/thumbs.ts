// The pad and the round buttons, drawn. What they mean is in touch.ts; this only shows it, and sends each finger where it
// belongs: a button that covers it first, the pad for the rest.
import Phaser from 'phaser';
import { COLORS, hex, RES } from '../layout.ts';
import { Held, Pad, PAD_REACH } from '../touch.ts';
import { words } from './pieces.ts';

export interface RoundButton {
  readonly held: Held;
}

export class Thumbs {
  readonly pad = new Pad();
  private readonly scene: Phaser.Scene;
  private readonly ring: Phaser.GameObjects.Graphics;
  private readonly buttons: { x: number; y: number; r: number; held: Held; face: Phaser.GameObjects.Container; onDown: () => void; onUp?: () => void }[] = [];
  private readonly tap: ((x: number, y: number) => void) | undefined;

  /** `free` says whether a touch there is the thumbs' at all; `tap` is told of a touch on the pad that never slid. */
  constructor(scene: Phaser.Scene, o: { free: (x: number, y: number) => boolean; tap?: (x: number, y: number) => void }) {
    this.scene = scene;
    this.tap = o.tap;
    this.ring = scene.add.graphics().setDepth(1000);
    const { input } = scene;
    const at = (p: Phaser.Input.Pointer): [number, number, number] => [p.id, p.x / RES, p.y / RES];
    input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const [id, x, y] = at(p);
      const b = this.buttons.find((b) => Math.hypot(x - b.x, y - b.y) <= b.r + 8);
      if (!b) {
        if (o.free(x, y)) this.pad.down(id, x, y);
      } else if (b.held.down(id)) {
        b.face.setScale(0.92);
        b.onDown();
      }
    });
    input.on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this.pad.move(...at(p)));
    const up = (p: Phaser.Input.Pointer): void => {
      const [id, x, y] = at(p);
      for (const b of this.buttons) {
        if (!b.held.up(id)) continue;
        b.face.setScale(1);
        b.onUp?.();
      }
      if (this.pad.up(id)) this.tap?.(x, y);
    };
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    // A call, a swipe to another app: no lift ever comes, so all is let go.
    const letGo = (): void => this.letGo();
    scene.game.events.on(Phaser.Core.Events.BLUR, letGo);
    scene.game.events.on(Phaser.Core.Events.HIDDEN, letGo);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.BLUR, letGo);
      scene.game.events.off(Phaser.Core.Events.HIDDEN, letGo);
    });
  }

  button(x: number, y: number, r: number, label: string, onDown: () => void, onUp?: () => void): RoundButton {
    const disc = this.scene.add.graphics();
    disc.fillStyle(0x000000, 0.25).fillCircle(0, 4, r);
    disc.fillStyle(hex(COLORS.button), 0.92).fillCircle(0, 0, r);
    disc.lineStyle(3, hex(COLORS.light), 0.9).strokeCircle(0, 0, r - 2);
    const face = this.scene.add.container(x, y, [disc, words(this.scene, 0, 0, label, 16, COLORS.onButton)]).setDepth(1000);
    const b = { x, y, r, held: new Held(), face, onDown, ...(onUp ? { onUp } : {}) };
    this.buttons.push(b);
    return b;
  }

  /** Once a frame. */
  draw(): void {
    const { pad, ring } = this;
    ring.clear();
    if (!pad.steering) return;
    ring.fillStyle(0x000000, 0.16).fillCircle(pad.base.x, pad.base.y, PAD_REACH + 14);
    ring.lineStyle(3, 0xffffff, 0.7).strokeCircle(pad.base.x, pad.base.y, PAD_REACH + 14);
    ring.fillStyle(0xffffff, 0.9).fillCircle(pad.base.x + pad.x * PAD_REACH, pad.base.y + pad.y * PAD_REACH, 21);
  }

  letGo(): void {
    this.pad.letGo();
    for (const b of this.buttons) {
      if (!b.held.on) continue;
      b.held.letGo();
      b.face.setScale(1);
      b.onUp?.();
    }
  }
}
