/**
 * The comic screen's own two sounds, in every comic: a soft pop as a bubble
 * comes in and a page-turn swish as a panel does. They sit under the
 * panel's.
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

export const SCREEN_CUES = {
  // A bubble comes in: a soft, short pop, never sharp.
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
    // A burst of bubbles is not a burst of pops.
    gap: 0.25,
    volume: 0.7,
    vary: true,
  },
  // A panel comes in: a quiet paper swish.
  turn: {
    recording: "story-turn",
    recipe: {
      gain: fromDb(9),
      layers: [
        {
          noise: true,
          length: 0.22,
          attack: 0.07,
          level: 0.1,
          filter: { type: "bandpass", from: 1800, to: 3600, q: 0.9 },
        },
      ],
    },
    gap: 0.2,
    volume: 0.6,
  },
} satisfies Record<string, CueSpec>;
