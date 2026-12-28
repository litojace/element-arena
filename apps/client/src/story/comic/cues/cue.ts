/** What a comic's sound cue is, as data (docs/story-comics.md). */
import type { SfxRecipe } from "../../../sfx";
import type { SoundId } from "../../../sounds/sound-files";

export interface CueSpec {
  /** The recording it plays (sounds/sound-files.ts). */
  recording: SoundId;
  /** The game's own effect it plays where the recording can't be had. */
  recipe: SfxRecipe;
  /** How soon it may play again (s): 0.1 unless given. */
  gap?: number;
  /** Of its usual level: 1 unless given. */
  volume?: number;
  /** Semitones above its recording: none unless given. */
  semitones?: number;
  /** Each play a little different. */
  vary?: boolean;
}

/** How one panel plays a cue, when not just as it is. */
export interface CueTuning {
  /** Semitones above its own note (a Keeper's FA is 5 above its DO). */
  semitones?: number;
  /** Falls silent this long after it starts, ms: somebody stopped humming. */
  cutAfter?: number;
}
