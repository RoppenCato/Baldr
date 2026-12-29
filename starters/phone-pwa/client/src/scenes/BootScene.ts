import Phaser from 'phaser';
import { url } from '../files.ts';
import type { GameLog } from '../game-log.ts';
import { gameStands, tell } from '../note.ts';
import { sounds } from '../sound.ts';

/** The first scene: where pictures and sounds load. Then the play scene starts. */
export class BootScene extends Phaser.Scene {
  private readonly log: GameLog;
  /** What was asked for and has not come: "image things". */
  private readonly missing = new Set<string>();

  constructor(o: { log: GameLog }) {
    super({ key: 'boot' });
    this.log = o.log;
  }

  preload(): void {
    // Counted by hand: a host answers a missing file with the page and "200", and Phaser's own 'loaderror' is silent about a
    // picture that came and is none.
    this.load.on('addfile', (key: string, type: string) => this.missing.add(`${type} ${key}`));
    this.load.on('filecomplete', (key: string, type: string) => this.missing.delete(`${type} ${key}`));
    this.load.image('ground', url('pictures/ground.jpg'));
    this.load.atlas('things', url('pictures/things.png'), url('pictures/things.json'));
    sounds.preload(this);
  }

  create(): void {
    if (this.missing.size) this.log.error(`did not come: ${[...this.missing].join(', ')}`);
    if ([...this.missing].some((f) => !f.startsWith('audio'))) {
      void tell('Some of the game’s pictures did not come.', 'Try again').then(() => location.reload());
      return;
    }
    this.log.note('boot done');
    gameStands();
    if (this.missing.size) void tell('Some of the sounds did not come. They will when the game is opened with the net on.', 'Play');
    this.scene.start('play');
  }
}
