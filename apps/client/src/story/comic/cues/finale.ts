/**
 * The finale's own sounds. `eighthNote` is the player's: DO, on top of the
 * seven the Keepers hold, which are in it too, so it stands alone when its
 * panel is read again. In the room it begins at the press and its panel
 * opens under it (story/finale/last-note.ts).
 * `sevenHeld` is that chord waiting; the room plays it round and round.
 */
import { fromDb } from "../../../sfx-recipes";
import type { SfxRecipe } from "../../../sfx";
import type { CueSpec } from "./cue";

/** The seven in fifths, FA at the bottom (cut-last-note.py has why). */
const SEVEN: readonly [hz: number, level: number][] = [
  [87.31, 0.1],
  [130.81, 0.13],
  [196, 0.11],
  [293.66, 0.08],
  [440, 0.05],
  [659.26, 0.03],
  [987.77, 0.02],
];
const HELD: SfxRecipe["layers"] = SEVEN.map(([hz, level]) => ({
  tone: "triangle",
  from: hz,
  to: hz,
  length: 1.6,
  attack: 0.25,
  hold: 0.6,
  level,
}));

export const FINALE_CUES = {
  eighthNote: {
    recording: "story-eighth-note",
    // One press, one note.
    gap: 1,
    recipe: {
      gain: fromDb(-3),
      layers: [
        { tone: "sine", from: 523.25, to: 523.25, length: 1.6, level: 0.26 },
        ...HELD,
      ],
    },
  },
  sevenHeld: {
    recording: "story-seven-held",
    recipe: { gain: fromDb(-4.4), layers: HELD },
  },
} satisfies Record<string, CueSpec>;
