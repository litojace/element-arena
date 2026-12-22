/**
 * Wombolder: a wombat with a boulder of a rump, the charger: stubborn,
 * always digging. Rump "bump"s, digging dirt and a grumpy stomp; its motif
 * is two knocks, "dun-dun".
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { crack, noise, thump, tone } from "./instruments";

/** A hollow knock, Wombolder's "dun". */
const knock = (at: number, level: number): ToneLayer =>
  tone("triangle", 440, 330, 0.08, level, { at });

export const WOMBOLDER: Record<string, SfxRecipe> = {
  // A fluffy rump "bwump".
  "rump-bump": {
    gain: 2.37,
    layers: [
      thump(220, 90, 0, 0.12, 0.45),
      noise("lowpass", 900, 300, 0.1, 0.3),
      tone("triangle", 330, 260, 0.08, 0.2),
    ],
  },
  // Digging dirt at a charge, then the hit.
  "burrow-rush": {
    gain: 3.46,
    layers: [
      noise("bandpass", 400, 1200, 0.45, 0.4, {
        attack: 0.05,
        flutter: { rate: 30, depth: 0.7 },
      }),
      tone("sawtooth", 90, 120, 0.45, 0.2, {
        filter: { type: "lowpass", from: 500, to: 900 },
      }),
      thump(240, 80, 0.4, 0.12, 0.35),
      knock(0.4, 0.2),
    ],
  },
  // A bush whirs out and back.
  "bush-boomerang": {
    gain: 2.57,
    layers: [
      noise("bandpass", 1200, 1200, 0.6, 0.5, {
        q: 2,
        flutter: { rate: 14, depth: 0.9 },
      }),
      tone("triangle", 500, 700, 0.3, 0.2, {
        wobble: { rate: 14, depth: 0.1 },
      }),
      tone("triangle", 700, 500, 0.3, 0.2, {
        at: 0.3,
        wobble: { rate: 14, depth: 0.1 },
      }),
      noise("highpass", 3000, 5000, 0.2, 0.15, {
        flutter: { rate: 16, depth: 0.7 },
      }),
    ],
  },
  // A grumpy stomp, twice ("dun-dun"), and a "hmph".
  "grudge-thump": {
    gain: 2.27,
    layers: [
      thump(260, 70, 0, 0.15, 0.45),
      knock(0, 0.25),
      thump(260, 70, 0.18, 0.15, 0.45),
      knock(0.18, 0.25),
      noise("lowpass", 1000, 300, 0.3, 0.25),
      tone("sawtooth", 140, 110, 0.3, 0.12, {
        at: 0.3,
        filter: { type: "lowpass", from: 700, to: 500 },
      }),
    ],
  },
  // Ultimate: rocks roll on and on, then it erupts.
  landslide: {
    gain: 3.75,
    layers: [
      noise("bandpass", 500, 1400, 1.0, 0.7, {
        attack: 0.15,
        hold: 0.3,
        flutter: { rate: 18, depth: 0.6 },
      }),
      tone("sawtooth", 70, 90, 1.0, 0.3, {
        filter: { type: "lowpass", from: 400, to: 700 },
        flutter: { rate: 10, depth: 0.5 },
      }),
      knock(0.2, 0.3),
      knock(0.36, 0.3),
      crack(0.95, 0.07, 0.3, 3000),
      thump(260, 45, 0.95, 0.5, 0.15),
      noise("bandpass", 1500, 500, 0.5, 0.6, {
        at: 0.95,
        flutter: { rate: 35, depth: 0.6 },
      }),
    ],
  },
};
