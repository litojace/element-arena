/**
 * The soft pop of something small coming in, which the Octave plays
 * (octave/move-sounds.ts). A comic's bubbles and pages come in without a
 * sound (owner, 31 Dec: "âm thanh tùm lum quá rối"; docs/story-audio/).
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

export const SCREEN_CUES = {
  // Soft and short, never sharp.
  pop: {
    recording: "story-pop",
    recipe: {
      gain: fromDb(4),
      layers: [
        {
          tone: "sine",
          from: 520,
          to: 820,
          length: 0.07,
          attack: 0.01,
          level: 0.12,
        },
      ],
    },
    // A burst of them is not a burst of pops.
    gap: 0.25,
    volume: 0.7,
    vary: true,
  },
} satisfies Record<string, CueSpec>;
