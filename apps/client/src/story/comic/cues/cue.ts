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
  /** From `cutAfter` it dies away over this long, ms: DIES_AWAY unless given.
   *  0 for what is caught short (a nut, a "ting" that finds its voice gone). */
  fadeOut?: number;
  /** It plays this many times, `every` ms apart: the steps of a walk. */
  repeat?: { times: number; every: number };
}
/** How long a sound takes to go once it is over (ms). Any faster, and one that
 *  is at its loudest is heard being cut. */
export const DIES_AWAY = 200;
/** How long it is heard at most, its fade with it (ms): for ever if nobody stops it. */
export const stopsAfter = ({
  cutAfter,
  fadeOut = DIES_AWAY,
}: CueTuning = {}) => (cutAfter === undefined ? Infinity : cutAfter + fadeOut);
