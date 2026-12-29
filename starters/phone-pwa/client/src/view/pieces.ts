// The few pieces both scenes are made of: words, a button, a clip of the picture sheet, something that floats up.
import Phaser from 'phaser';
import things from '../../../assets/pictures/things.json';
import { COLORS, FONT, hex, RES } from '../layout.ts';
import { settings } from '../settings.ts';
import { sounds } from '../sound.ts';

export function words(scene: Phaser.Scene, x: number, y: number, text: string, size: number, color: string, width = 372): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, align: 'center', wordWrap: { width }, resolution: RES })
    .setOrigin(0.5);
}

/** A button for a thumb: 46 high, and it answers the finger in the same frame. */
export function button(scene: Phaser.Scene, x: number, y: number, width: number, text: string, onTap: () => void): Phaser.GameObjects.Text {
  const back = scene.add.graphics({ x, y }).fillStyle(hex(COLORS.button), 1).fillRoundedRect(-width / 2, -23, width, 46, 13);
  const label = words(scene, x, y, text, 16, COLORS.onButton);
  const zone = scene.add.zone(x, y, width + 6, 50).setInteractive();
  zone.on('pointerdown', () => {
    sounds.play('tap');
    back.setScale(0.94);
    label.setScale(0.94);
    // On the lift, wherever it is: a page that opens a file or a link wants a finished tap.
    scene.input.once('pointerup', () => {
      back.setScale(1);
      label.setScale(1);
      onTap();
    });
  });
  return label;
}

/** The frames of a clip on the picture sheet, in order: clip('hero/run/s'). */
export function clip(name: string): string[] {
  const frames = Object.keys(things.frames).filter((f) => f.startsWith(`${name}/`));
  if (!frames.length) throw new Error(`no frames "${name}/…" in things.json`);
  return frames;
}

/** One picture of the sheet: frame('coins'). */
export function frame(name: keyof typeof things.frames): string {
  return name;
}

/** Make the clip an animation once for the whole game; gives its key. */
export function anim(scene: Phaser.Scene, frames: string[], ms: number, loop = false): string {
  const key = frames[0]!.replace(/\/\d+$/, '');
  if (!scene.anims.exists(key)) scene.anims.create({ key, frames: frames.map((f) => ({ key: 'things', frame: f })), duration: ms, repeat: loop ? -1 : 0 });
  return key;
}

/** A word that rises and fades where something happened. */
export function floatUp(scene: Phaser.Scene, x: number, y: number, text: string, color: string): void {
  const t = words(scene, x, y, text, 22, color).setStroke(COLORS.dark, 5).setDepth(900);
  scene.tweens.add({ targets: t, y: y - 42, alpha: { from: 1, to: 0 }, duration: 750, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
}

/** The time a glide takes: none with fewer effects, so things jump into place. */
export const ms = (n: number): number => settings.ms(n);
