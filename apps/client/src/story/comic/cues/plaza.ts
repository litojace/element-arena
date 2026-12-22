/**
 * The Plaza's sounds, for the chapters that end at home (4, 5, 7 and the
 * finale: `plaza-fountain`).
 */
import type { CueSpec } from "./cue";
import { recipe, rush } from "./recipe-parts";

export const PLAZA_CUES = {
  // The fountain's water; `cutAfter`, then again, for the beat it misses.
  fountain: {
    recording: "story-fountain",
    recipe: recipe(
      -4,
      rush(1.6, 1100, 1300, 0.14, { flutter: { rate: 11, depth: 0.35 } }),
    ),
  },
} satisfies Record<string, CueSpec>;
