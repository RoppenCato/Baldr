// Thumbs, as five small parts that know nothing of the screen: they are told where a finger is and what time it is, and
// say what it means. So they are tested in Node (client/test/touch.test.ts). view/thumbs.ts draws them, scenes/ThumbScene.ts
// shows all five at work. Take the ones the game needs, delete the rest.
//
// What they keep to (from Zite2's and Drok's first plays on Robin's phone):
//   a held thumb lets go when that finger lifts, never because it slid somewhere;
//   sliding is steering: from left to right without lifting, and turning back never crosses the whole pad first;
//   a press is never lost for being a tenth of a second early.
// Lengths are design units (412 across the screen), times milliseconds.

/** How far a thumb slides before a touch steers and is no longer a tap. */
const DRAG_START = 10;
/** The pad's reach, and the wobble near its middle that counts as nothing. */
export const PAD_REACH = 46;
const PAD_DEAD = 7;

/**
 * One sliding pad, wherever the thumb comes down. `x`, `y` are the push, 0 to 1 along each way together. Past its reach the
 * pad comes along under the thumb. A touch that never slid was a tap: `up` says so, for a game where a tap means
 * something of its own (walk there, take that).
 */
export class Pad {
  x = 0;
  y = 0;
  /** Where the pad stands and where the thumb is, for the drawing; `steering` is false while the touch may still be a tap. */
  readonly base = { x: 0, y: 0 };
  readonly thumb = { x: 0, y: 0 };
  steering = false;
  private finger: number | null = null;

  get held(): boolean {
    return this.finger !== null;
  }

  /** A finger comes down on the pad's part of the screen. The second one there is not the pad's: false. */
  down(finger: number, x: number, y: number): boolean {
    if (this.finger !== null) return false;
    this.finger = finger;
    this.base.x = this.thumb.x = x;
    this.base.y = this.thumb.y = y;
    return true;
  }

  move(finger: number, x: number, y: number): void {
    if (finger !== this.finger) return;
    this.thumb.x = x;
    this.thumb.y = y;
    let dx = x - this.base.x;
    let dy = y - this.base.y;
    let d = Math.hypot(dx, dy);
    if (!this.steering && d < DRAG_START) return;
    this.steering = true;
    if (d > PAD_REACH) {
      dx *= PAD_REACH / d;
      dy *= PAD_REACH / d;
      d = PAD_REACH;
      this.base.x = x - dx;
      this.base.y = y - dy;
    }
    this.x = d < PAD_DEAD ? 0 : dx / PAD_REACH;
    this.y = d < PAD_DEAD ? 0 : dy / PAD_REACH;
  }

  /** The finger lifts: a dead stop. True when it was a tap. Another finger's lift changes nothing. */
  up(finger: number): boolean {
    if (finger !== this.finger) return false;
    const tap = !this.steering;
    this.letGo();
    return tap;
  }

  /** Let go of everything: the page lost the screen, a window opened. */
  letGo(): void {
    this.finger = null;
    this.steering = false;
    this.x = this.y = 0;
  }
}

/** A button that is held until its own finger lifts, wherever that finger is by then. */
export class Held {
  private finger: number | null = null;

  get on(): boolean {
    return this.finger !== null;
  }

  down(finger: number): boolean {
    if (this.finger !== null) return false;
    this.finger = finger;
    return true;
  }

  /** True when it was this button's finger. */
  up(finger: number): boolean {
    if (finger !== this.finger) return false;
    this.finger = null;
    return true;
  }

  letGo(): void {
    this.finger = null;
  }
}

/** A press a little too early is kept: pressed while he still swings, it comes the moment he can. */
export class Early {
  private at = -Infinity;
  private readonly keep: number;

  constructor(keepMs = 150) {
    this.keep = keepMs;
  }

  press(now: number): void {
    this.at = now;
  }

  /** Ask each frame, with whether he can act now. True once for a press, and the press is used up. */
  take(now: number, can: boolean): boolean {
    if (!can || now - this.at > this.keep) return false;
    this.at = -Infinity;
    return true;
  }
}

/** A tap shorter than this is a tap; and how long a tapped guard stands. */
const TAP_MS = 150;
export const TAP_GUARD_MS = 450;

/** The guard: a tap holds it up for 0.45 s, a hold until the thumb lifts. So a quick tap on a tell works too. */
export class Guard {
  private downAt = 0;
  private until = -Infinity;
  private held = false;

  down(now: number): void {
    this.downAt = now;
    this.held = true;
  }

  up(now: number): void {
    if (!this.held) return;
    this.held = false;
    this.until = now - this.downAt < TAP_MS ? this.downAt + TAP_GUARD_MS : now;
  }

  on(now: number): boolean {
    return this.held || now < this.until;
  }

  letGo(): void {
    this.held = false;
    this.until = -Infinity;
  }
}

/** The tell: shown for exactly as long as the wind-up takes, so that the blow can be answered when it comes. */
export class Tell {
  private from = -Infinity;
  private length = 0;

  start(now: number, windupMs: number): void {
    this.from = now;
    this.length = windupMs;
  }

  on(now: number): boolean {
    return now >= this.from && now < this.from + this.length;
  }

  /** 0 as he begins to wind up, 1 as the blow lands. */
  share(now: number): number {
    return this.length ? Math.min(1, Math.max(0, (now - this.from) / this.length)) : 1;
  }

  stop(): void {
    this.from = -Infinity;
  }
}
