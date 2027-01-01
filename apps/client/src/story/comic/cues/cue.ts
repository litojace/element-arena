/** What a comic's sound cue is, as data (docs/story-comics.md). */
import type { SfxRecipe } from "../../../sfx";
import type { SoundId } from "../../../sounds/sound-files";

export interface CueSpec {
  /** The recording it plays (sounds/sound-files.ts). */
  recording: SoundId;
  /** Other takes of the same sound: which one plays is chance (takes.ts). */
  takes?: readonly SoundId[];
  /** The game's own effect it plays where the recording can't be had. */
  recipe: SfxRecipe;
  /** How soon it may play again (s): 0.1 unless given. */
  gap?: number;
  /** Of its usual level: 1 unless given. */
  volume?: number;
  /** Each play a little different. */
  vary?: boolean;
  /**
   * It carries the plot (the Hum, a wrong note, a Keeper's): what is heard
   * behind the page gives way this long from its start, ms
   * (comic-soundscape.ts), so nothing ever masks it.
   */
  clear?: number;
}

/** How one panel plays a cue, when not just as it is. */
export interface CueTuning {
  /** Semitones above its own note (a Keeper's FA is 5 above its DO). */
  semitones?: number;
  /** Falls silent this long after it starts, ms: somebody stopped humming. */
  cutAfter?: number;
  /** From `cutAfter` it dies away over this long, ms: at once unless given. */
  fadeOut?: number;
  /** It plays this many times, `every` ms apart: the steps of a walk. */
  repeat?: { times: number; every: number };
}
/** How long it is heard at most, its fade with it (ms): for ever if nobody stops it. */
export const stopsAfter = ({ cutAfter, fadeOut }: CueTuning = {}) =>
  cutAfter === undefined ? Infinity : cutAfter + (fadeOut ?? 0);
