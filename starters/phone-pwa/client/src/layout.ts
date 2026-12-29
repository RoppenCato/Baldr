// What every scene shares: the design size, the colours and the letters.
import type Phaser from 'phaser';
import { IDEA, inkOn } from './idea.ts';

// The design size: an Android phone, portrait (Robin judges at 412 by 915). Everything is placed in these units. Phaser
// scales it to fit whatever screen it gets and centres it; a wider screen gets bands at the sides.
export const DESIGN_WIDTH = 412;
export const DESIGN_HEIGHT = 915;

/**
 * Canvas pixels to a design unit, so that shapes and words are sharp on a phone's dense screen: the canvas is the design
 * size times this, and every scene's camera zooms by it (`sharp`). At most 2: a phone at 2.6 still looks sharp and
 * fills half as many pixels (Drok). A finger's place is `p.x / RES`.
 */
export const RES = Math.min(2, Math.max(1, window.devicePixelRatio || 1));

/** First in every scene's create(): from here on the scene is placed in design units. */
export function sharp(scene: Phaser.Scene): void {
  // A camera zooms about its middle: this scroll puts design 0, 0 in the canvas's top left corner.
  scene.cameras.main.setZoom(RES).setScroll((DESIGN_WIDTH * (1 - RES)) / 2, (DESIGN_HEIGHT * (1 - RES)) / 2);
}

/** The idea's colours (data/game.json), and the letters that can be read on them. */
export const COLORS = {
  sky: IDEA.sky,
  ground: IDEA.ground,
  leaf: IDEA.leaf,
  light: IDEA.light,
  onSky: inkOn(IDEA.sky),
  /** The counter on the sky: the light where the sky is dark, else as the other letters there. */
  count: inkOn(IDEA.sky) === inkOn('#000000') ? IDEA.light : inkOn(IDEA.sky),
  onGround: inkOn(IDEA.ground),
  button: '#14202a',
  onButton: '#f6f2e6',
  dark: '#14202a',
  bad: '#e5484d',
} as const;

/** A colour written '#rrggbb' as the number Phaser's shapes want. */
export const hex = (color: string): number => Number.parseInt(color.slice(1), 16);

/** The letters: the phone's own, until the game chooses some. */
export const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';
