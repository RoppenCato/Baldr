// The sounds. assets/sounds/sounds.json names them: each has one file or several, and a volume. One is played at a time
// at a slightly different pitch, never the same file twice running, so that a hundred steps are not one step a hundred
// times. Silent with "Sound: off" and with ?mute=1 in the address (a chat's tests). A name that is not in the list is a
// type error, a file that is not there fails the test. (Drok's, cut down.)
import type Phaser from 'phaser';
import list from '../../assets/sounds/sounds.json';
import { url } from './files.ts';
import { settings } from './settings.ts';

export type SoundName = keyof typeof list;
/** The same sound is not started twice within this time: five coins at once are one sound to the ear. */
const APART_MS = 50;

class Sounds {
  /** How many were started, by name: for a test to read, since a test page is mute. */
  readonly played: Record<string, number> = {};
  private manager: Phaser.Sound.BaseSoundManager | null = null;
  private readonly last = new Map<string, { at: number; file: number }>();
  private readonly mute = new URLSearchParams(location.search).get('mute') === '1';

  /** In the boot scene's preload. */
  preload(scene: Phaser.Scene): void {
    this.manager = scene.sound;
    for (const { files } of Object.values(list)) for (const f of files) scene.load.audio(f, url(`sounds/${f}.ogg`));
  }

  play(name: SoundName, loud = 1): void {
    const { files, volume } = list[name];
    const now = performance.now();
    const last = this.last.get(name) ?? { at: -Infinity, file: -1 };
    if (now - last.at < APART_MS) return;
    let file = Math.floor(Math.random() * files.length);
    if (file === last.file) file = (file + 1) % files.length;
    this.last.set(name, { at: now, file });
    this.played[name] = (this.played[name] ?? 0) + 1;
    if (this.mute || settings.get().mute || !this.manager?.game.cache.audio.exists(files[file]!)) return;
    this.manager.play(files[file]!, { volume: Math.min(1, volume * loud), rate: 0.95 + Math.random() * 0.1 });
  }
}

export const sounds = new Sounds();
