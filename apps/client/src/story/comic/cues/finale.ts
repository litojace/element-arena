/**
 * The finale's own sounds. `eighthNote` is the player's: DO, on top of the
 * seven the Keepers hold, which are in it too, so it stands alone when its
 * panel is read again. In the room it begins at the press and its panel
 * opens under it (story/finale/last-note.ts).
 * `sevenHeld` is that chord waiting; the room plays it round and round.
 * `heldDo` to `heldTi` are its notes one by one, as the Octave builds it up,
 * and `fawnHum` is Fawnfare trying each (story/octave/octave-sounds.ts).
 */
import { fromDb } from "../../../sfx-recipes";
import type { SfxRecipe } from "../../../sfx";
import type { CueSpec } from "./cue";

/** The seven in fifths, FA at the bottom (cut-last-note.py has why). */
const SEVEN = {
  fa: [87.31, 0.1],
  do: [130.81, 0.13],
  sol: [196, 0.11],
  re: [293.66, 0.08],
  la: [440, 0.05],
  mi: [659.26, 0.03],
  ti: [987.77, 0.02],
} as const;
type Held = keyof typeof SEVEN;
const heldLayer = (
  note: Held,
  times = 1,
  of = 1,
): SfxRecipe["layers"][number] => ({
  tone: "triangle",
  from: SEVEN[note][0] * times,
  to: SEVEN[note][0] * times,
  length: 1.6,
  attack: 0.25,
  hold: 0.6,
  level: SEVEN[note][1] * of,
});
/** A low one alone has its octaves over it, for a phone's speaker. */
const OCTAVES: Partial<Record<Held, readonly [times: number, of: number][]>> = {
  fa: [
    [2, 0.6],
    [4, 0.4],
  ],
  do: [[2, 0.55]],
  sol: [[2, 0.3]],
};
const HELD = (Object.keys(SEVEN) as Held[]).map((note) => heldLayer(note));
/** A held note's recording, ms: nothing behind the page masks it. */
const HELD_MS = 8000;
/** One of them alone. */
const held = (note: Held): CueSpec => ({
  recording: `story-held-${note}`,
  clear: HELD_MS,
  recipe: {
    gain: fromDb(-3.2),
    layers: [
      heldLayer(note),
      ...(OCTAVES[note] ?? []).map(([times, of]) => heldLayer(note, times, of)),
    ],
  },
});

export const FINALE_CUES = {
  eighthNote: {
    recording: "story-eighth-note",
    clear: 7100,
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
    clear: HELD_MS,
    recipe: { gain: fromDb(-4.4), layers: HELD },
  },
  heldDo: held("do"),
  heldRe: held("re"),
  heldMi: held("mi"),
  heldFa: held("fa"),
  heldSol: held("sol"),
  heldLa: held("la"),
  heldTi: held("ti"),
  fawnHum: {
    recording: "story-fawn-hum",
    clear: 1300,
    recipe: {
      gain: fromDb(-9.2),
      layers: [
        {
          tone: "triangle",
          from: 523.25,
          to: 523.25,
          length: 0.9,
          attack: 0.12,
          hold: 0.35,
          level: 0.2,
        },
      ],
    },
  },
} satisfies Record<string, CueSpec>;
