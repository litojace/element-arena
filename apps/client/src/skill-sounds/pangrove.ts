/**
 * Pangrove: a pangolin whose scales are living leaves, the armored
 * burrower. Leafy rustle, scales flung like wood chips, digging; its motif
 * is two wood-block knocks a fourth apart, G5 then C6.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, SfxLayer } from "../sfx";
import { noise, thump, tone } from "./instruments";

/** A wood block: a short triangle and its woody overtone. Two layers. */
const knock = (at: number, hz: number, level: number): SfxLayer[] => [
  tone("triangle", hz, hz * 0.97, 0.05, level, { at }),
  tone("sine", hz * 3.01, hz * 3, 0.03, level * 0.4, { at }),
];
/** Pangrove's motif: G5 then C6, knocked. */
const MOTIF = [784, 1046] as const;

export const PANGROVE: Record<string, SfxRecipe> = {
  // A leafy swipe and a knock of scales.
  "scale-swipe": {
    gain: 3.47,
    layers: [
      noise("bandpass", 2800, 1500, 0.12, 0.35, {
        flutter: { rate: 16, depth: 0.7 },
      }),
      ...knock(0, MOTIF[0], 0.2),
    ],
  },
  // A sticky "thwip!", then a zip along it.
  "tongue-grapple": {
    gain: 2.45,
    layers: [
      tone("sine", 400, 1600, 0.1, 0.3),
      noise("bandpass", 2000, 4000, 0.1, 0.2),
      noise("bandpass", 1000, 3000, 0.25, 0.3, { at: 0.12, attack: 0.05 }),
      ...knock(0.35, MOTIF[1], 0.2),
    ],
  },
  // Two scales knock off (the motif) and fly as leaf blades.
  "scale-shrapnel": {
    gain: 2.96,
    layers: [
      ...knock(0, MOTIF[0], 0.4),
      ...knock(0.05, MOTIF[1], 0.4),
      noise("bandpass", 3000, 1500, 0.2, 0.5, {
        flutter: { rate: 20, depth: 0.8 },
      }),
      noise("highpass", 4000, 6000, 0.15, 0.25, {
        at: 0.08,
        flutter: { rate: 30, depth: 0.7 },
      }),
    ],
  },
  // Digging down, out of sight.
  tunnel: {
    gain: 3.39,
    layers: [
      thump(260, 70, 0, 0.15, 0.35),
      noise("lowpass", 1500, 400, 0.45, 0.45, {
        attack: 0.03,
        flutter: { rate: 25, depth: 0.7 },
      }),
      tone("sawtooth", 200, 80, 0.4, 0.15, {
        filter: { type: "lowpass", from: 800, to: 300 },
      }),
    ],
  },
  // Ultimate: the motif, then leaves whirl up into a storm.
  "leaf-storm": {
    gain: 3.19,
    layers: [
      ...knock(0.1, MOTIF[0], 0.35),
      ...knock(0.2, MOTIF[1], 0.35),
      noise("bandpass", 800, 2400, 1.2, 0.7, {
        attack: 0.2,
        hold: 0.3,
        q: 1.2,
        flutter: { rate: 9, depth: 0.6 },
      }),
      noise("highpass", 3000, 5000, 1.0, 0.3, {
        attack: 0.2,
        flutter: { rate: 16, depth: 0.8 },
      }),
      tone("triangle", 500, 900, 1.0, 0.2, {
        wobble: { rate: 9, depth: 0.15 },
      }),
    ],
  },
};
