/**
 * Voltkit: a sugar glider, Electric. Bright, zippy chirps and static crackle;
 * its motif is a rising fourth, E6 then A6 ("bip-bip").
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, glass, noise, ping, thump, tone } from "./instruments";

/** Voltkit's motif: a rising fourth, E6 then A6. */
const MOTIF = [1319, 1760] as const;

export const VOLTKIT: Record<string, SfxRecipe> = {
  // A tiny "tsip": a square chirp down, a crackle, a glint.
  "spark-dart": {
    gain: 1.36,
    layers: [
      tone("square", 1500, 950, 0.09, 0.35, {
        wobble: { rate: 45, depth: 0.05 },
        filter: { type: "lowpass", from: 6000, to: 3000 },
      }),
      crack(0, 0.04, 0.25, 6000),
      ping(2400, 0, 0.06, 0.12),
    ],
  },
  // "TZEW!" then the motif as the paralysis locks.
  "static-lance": {
    gain: 1.18,
    layers: [
      tone("square", 2000, 420, 0.2, 0.45, {
        wobble: { rate: 38, depth: 0.1 },
        filter: { type: "lowpass", from: 9000, to: 2000 },
      }),
      tone("sawtooth", 1000, 210, 0.2, 0.2, {
        detune: 12,
        filter: { type: "lowpass", from: 5000, to: 1200 },
      }),
      noise("highpass", 3500, 2200, 0.18, 0.35, {
        flutter: { rate: 60, depth: 0.85 },
      }),
      ping(MOTIF[0], 0.16, 0.14, 0.16),
      ping(MOTIF[1], 0.21, 0.16, 0.14),
    ],
  },
  // A metal rod clinks into the ground, then the line hums and crackles.
  "lightning-rod": {
    gain: 1.56,
    layers: [
      ...glass(2200, 0, 0.22, 0.3),
      thump(500, 160, 0, 0.08, 0.35),
      tone("square", 110, 130, 0.5, 0.22, {
        at: 0.05,
        attack: 0.06,
        hold: 0.4,
        filter: { type: "lowpass", from: 900, to: 1300 },
        flutter: { rate: 50, depth: 0.6 },
      }),
      noise("highpass", 4000, 6000, 0.45, 0.14, {
        at: 0.05,
        hold: 0.3,
        flutter: { rate: 55, depth: 0.9 },
      }),
    ],
  },
  // "Pop!" then "wheee": a shove and a rising glide.
  "static-glide": {
    gain: 2.46,
    layers: [
      thump(900, 180, 0, 0.07, 0.45),
      noise("bandpass", 2500, 1200, 0.06, 0.4),
      noise("bandpass", 600, 3200, 0.42, 0.3, { at: 0.05, attack: 0.08 }),
      tone("sine", 700, 1500, 0.38, 0.16, {
        at: 0.08,
        attack: 0.04,
        wobble: { rate: 7, depth: 0.02 },
      }),
      ping(MOTIF[0], 0.3, 0.15, 0.1),
      ping(MOTIF[1], 0.36, 0.18, 0.1),
    ],
  },
  // Ultimate: static charges up, a thunder crack, a rolling boom, the motif on top.
  thunderstorm: {
    gain: 2.34,
    layers: [
      tone("square", 180, 1400, 0.42, 0.4, {
        attack: 0.05,
        wobble: { rate: 30, depth: 0.08 },
        filter: { type: "lowpass", from: 900, to: 6000 },
      }),
      noise("highpass", 2000, 5000, 0.42, 0.15, {
        attack: 0.1,
        flutter: { rate: 50, depth: 0.9 },
      }),
      crack(0.42, 0.09, 0.5, 4000),
      thump(220, 45, 0.42, 0.85, 0.25),
      noise("lowpass", 2500, 250, 0.9, 0.85, {
        at: 0.44,
        flutter: { rate: 14, depth: 0.5 },
      }),
      ping(MOTIF[0], 0.44, 0.3, 0.13),
      ping(MOTIF[1], 0.5, 0.5, 0.13),
    ],
  },
};
