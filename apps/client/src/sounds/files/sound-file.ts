import type { LoopPoints } from "../held-sound";

/** One recorded sound: its file and its level (sound-files.ts lists them all). */
export interface SoundFile {
  url: string;
  /**
   * Its level on the effects bus, against the recipe it stands in for:
   * the files peak at -1 dBFS, and this brings each one's loudest 50 ms to
   * its recipe's (measured as docs/music.md does; the measurements are in
   * the set's `.levels.json`, which only the test reads).
   */
  gain: number;
  /** Where it goes round while it is held (sounds/held-sound.ts), if it can be. */
  loop?: LoopPoints;
}
