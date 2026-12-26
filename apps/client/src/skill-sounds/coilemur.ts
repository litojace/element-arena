/**
 * Coilemur: a ring-tailed lemur whose tail is an electromagnet. Lower and
 * heavier than Voltkit's chirps: a magnetic hum, metal "clank"s and a
 * "zhoop" pulling back; its motif is a falling fourth, A5 then E5, buzzed.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, glass, noise, thump, tone } from "./instruments";

/** A short square buzz, softened. */
const buzz = (at: number, hz: number, level: number) =>
  tone("square", hz, hz, 0.1, level, {
    at,
    filter: { type: "lowpass", from: 2500, to: 1500 },
  });
/** Coilemur's motif: a falling fourth, A5 then E5. */
const MOTIF = [880, 659] as const;

export const COILEMUR: Record<string, SfxRecipe> = {
  // A buzzy swipe.
  "coil-swipe": {
    gain: 3.1,
    layers: [
      noise("bandpass", 900, 2600, 0.1, 0.35),
      tone("square", 220, 180, 0.1, 0.2, {
        filter: { type: "lowpass", from: 1800, to: 900 },
        wobble: { rate: 60, depth: 0.05 },
      }),
    ],
  },
  // A tail crack, then a magnetic "zhoop" pulling back.
  "magnet-lash": {
    gain: 1.76,
    layers: [
      crack(0, 0.03, 0.45, 4500),
      tone("square", 800, 200, 0.3, 0.25, {
        at: 0.06,
        filter: { type: "lowpass", from: 3000, to: 800 },
        wobble: { rate: 25, depth: 0.15 },
      }),
      noise("bandpass", 2000, 600, 0.3, 0.2, {
        at: 0.06,
        flutter: { rate: 50, depth: 0.8 },
      }),
    ],
  },
  // A metal "clank" as it clamps on, a charge winds up and pops.
  "static-clamp": {
    gain: 2.4,
    layers: [
      tone("triangle", 1400, 1100, 0.05, 0.35),
      ...glass(2100, 0, 0.12, 0.15),
      tone("square", 300, 1200, 0.35, 0.15, {
        at: 0.05,
        filter: { type: "lowpass", from: 1200, to: 4000 },
        wobble: { rate: 40, depth: 0.08 },
      }),
      crack(0.4, 0.05, 0.4, 4000),
    ],
  },
  // A zap, the motif, and a tense wire buzzing.
  "live-wire": {
    gain: 2.16,
    layers: [
      crack(0, 0.03, 0.3, 5000),
      buzz(0, MOTIF[0], 0.15),
      buzz(0.09, MOTIF[1], 0.15),
      tone("square", 120, 130, 0.5, 0.25, {
        hold: 0.4,
        filter: { type: "lowpass", from: 1000, to: 1600 },
        flutter: { rate: 60, depth: 0.7 },
      }),
      noise("highpass", 3500, 5000, 0.45, 0.15, {
        hold: 0.3,
        flutter: { rate: 55, depth: 0.9 },
      }),
    ],
  },
  // Ultimate: a deep magnet hum swells and pulses, pulling everything in.
  electromagnet: {
    gain: 3.94,
    layers: [
      thump(180, 45, 0, 0.3, 0.12),
      tone("sawtooth", 70, 140, 1.2, 0.2, {
        attack: 0.25,
        hold: 0.3,
        filter: { type: "lowpass", from: 500, to: 1500 },
        wobble: { rate: 8, depth: 0.04 },
      }),
      tone("square", 140, 280, 1.2, 0.3, {
        attack: 0.3,
        filter: { type: "lowpass", from: 800, to: 2400 },
        flutter: { rate: 12, depth: 0.6 },
      }),
      noise("highpass", 3000, 6000, 1.0, 0.12, {
        attack: 0.3,
        flutter: { rate: 50, depth: 0.9 },
      }),
      buzz(0.2, MOTIF[0], 0.08),
      buzz(0.35, MOTIF[1], 0.08),
    ],
  },
};
