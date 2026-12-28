/**
 * The entrances that sound, by the Look item that plays them. Only their
 * owner hears one, in a match (battle/entrance-audio.ts). Its level is never
 * over the countdown's tick, which starts with it (tests/unit/
 * entrance-audio.test.ts).
 */
import { fromDb } from "../sfx-recipes";
import type { CueSpec } from "../story/comic/cues/cue";
import { KEEPER_NOTES } from "../story/comic/cues/notes";
import { seedLands } from "./signature/octave-steps";

const C5 = 523.25;
/** DO to TI and the high DO, semitones over DO. */
const SCALE = [...Object.values(KEEPER_NOTES), 12];

export const ENTRANCE_SOUNDS: Readonly<Record<string, CueSpec>> = {
  // A note for each stump the seed lands on; the eighth rings.
  "octave-entrance": {
    recording: "story-octave-entrance",
    gap: 1,
    recipe: {
      gain: fromDb(7.3),
      layers: SCALE.map((above, i) => {
        const hz = C5 * 2 ** (above / 12),
          last = i === SCALE.length - 1;
        return {
          tone: "triangle",
          from: hz,
          to: hz,
          at: seedLands(i),
          length: last ? 0.9 : 0.12,
          level: last ? 0.2 : 0.16,
        };
      }),
    },
  },
};
