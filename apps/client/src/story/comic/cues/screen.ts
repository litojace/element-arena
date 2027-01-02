/** The soft sounds of something small coming in. */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

const SOFT_POP: CueSpec["recipe"] = {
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
};

export const SCREEN_CUES = {
  // A speech bubble popping in: short and round (bubble-pops.ts).
  bubblePop: {
    recording: "story-bubble-pop-1",
    takes: ["story-bubble-pop-2", "story-bubble-pop-3"],
    recipe: SOFT_POP,
  },
  // A lantern of the Octave's touching down (octave/move-sounds.ts).
  pop: {
    recording: "story-pop",
    recipe: SOFT_POP,
    // A burst of them is not a burst of pops.
    gap: 0.25,
    volume: 0.7,
    vary: true,
  },
} satisfies Record<string, CueSpec>;
