/**
 * The premiere's own sounds (story/premiere/film.ts): what is heard of its
 * meadow. Any comic may play them.
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** What a bobwhite calls: "bob", and a rest before its "WHITE", ms. */
export const BOBWHITE = { bob: 300, white: 720 };

export const PREMIERE_CUES = {
  // A bobwhite somewhere in the grass, far off, once: "bob... WHITE".
  bobwhite: {
    recording: "story-bobwhite",
    recipe: {
      gain: fromDb(-8),
      layers: [
        {
          tone: "sine",
          from: 1550,
          to: 1550,
          length: 0.26,
          attack: 0.05,
          level: 0.07,
        },
        {
          tone: "sine",
          at: BOBWHITE.white / 1000,
          from: 1700,
          to: 2200,
          length: 0.34,
          attack: 0.06,
          level: 0.12,
        },
      ],
    },
  },
} satisfies Record<string, CueSpec>;
