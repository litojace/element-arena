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

/**
 * A long recording that loops behind a scene (sound-beds.ts). Its file
 * holds a little of the loop again before its start and after its end, so
 * the two meet on the same sound wherever a decoder puts its first sample.
 * Its `gain` is its usual level behind a page (docs/audio/story-soundscapes.md,
 * "Levels"): it stands in for no recipe, and is quiet if it can't be had.
 */
export interface BedFile extends SoundFile {
  /** What repeats, in seconds into the file. */
  loop: { from: number; to: number };
  /** Just before each of its moments (s into the file): a wave, a gust. */
  starts: readonly number[];
}
