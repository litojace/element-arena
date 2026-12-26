/**
 * Duskveil: a hooded lantern wisp, Shadow: spooky but sweet. Ghostly puffs,
 * a lantern's creak and a soft wail; its motif is a ghost's "oo-OO", a
 * minor third up, A4 then C5.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { crack, glass, noise, thump, tone } from "./instruments";

/** A ghost's soft "oo", wavering. */
const ghost = (
  at: number,
  hz: number,
  length: number,
  level: number,
): ToneLayer =>
  tone("sine", hz, hz, length, level, {
    at,
    attack: 0.04,
    wobble: { rate: 6, depth: 0.03 },
  });
/** Duskveil's motif: "oo-OO", A5 then C6. */
const MOTIF = [880, 1046] as const;

export const DUSKVEIL: Record<string, SfxRecipe> = {
  // A ghostly puff.
  "lantern-wisp": {
    gain: 2.88,
    layers: [
      noise("bandpass", 900, 600, 0.12, 0.3, { q: 1 }),
      tone("sine", 660, 520, 0.12, 0.15, {
        attack: 0.02,
        wobble: { rate: 7, depth: 0.04 },
      }),
    ],
  },
  // A shadow crawls out with a dark hiss, then snaps shut.
  "shade-crawl": {
    gain: 2.85,
    layers: [
      noise("bandpass", 400, 1400, 0.3, 0.8, { attack: 0.05 }),
      tone("sawtooth", 200, 140, 0.3, 0.35, {
        detune: 15,
        filter: { type: "lowpass", from: 1000, to: 500 },
      }),
      thump(300, 120, 0.28, 0.08, 0.2),
      crack(0.28, 0.03, 0.2, 3000),
    ],
  },
  // Three flickering ghost flames under an eerie tone.
  ghostfire: {
    gain: 2.72,
    layers: [
      noise("bandpass", 1400, 900, 0.1, 0.6, {
        flutter: { rate: 25, depth: 0.7 },
      }),
      noise("bandpass", 1500, 950, 0.1, 0.57, {
        at: 0.08,
        flutter: { rate: 25, depth: 0.7 },
      }),
      noise("bandpass", 1600, 1000, 0.1, 0.54, {
        at: 0.16,
        flutter: { rate: 25, depth: 0.7 },
      }),
      ghost(0, 880, 0.3, 0.2),
    ],
  },
  // The lantern creaks on its hook, clinks, and the ghost sings the motif.
  "haunted-lantern": {
    gain: 2.41,
    layers: [
      tone("sawtooth", 300, 260, 0.15, 0.3, {
        filter: { type: "lowpass", from: 1500, to: 900 },
        flutter: { rate: 35, depth: 0.9 },
      }),
      ...glass(1760, 0.12, 0.25, 0.25),
      ghost(0.2, MOTIF[0], 0.25, 0.24),
      ghost(0.38, MOTIF[1], 0.3, 0.24),
    ],
  },
  // Ultimate: a wraith wails up out of the dark, the motif high above it.
  "wraith-hunt": {
    gain: 2.21,
    layers: [
      tone("sine", 330, 880, 0.9, 0.22, {
        attack: 0.2,
        wobble: { rate: 6, depth: 0.06 },
      }),
      tone("sawtooth", 110, 165, 0.9, 0.15, {
        filter: { type: "lowpass", from: 600, to: 1500 },
        wobble: { rate: 5, depth: 0.03 },
      }),
      noise("bandpass", 500, 2500, 1.0, 0.3, {
        attack: 0.3,
        flutter: { rate: 8, depth: 0.5 },
      }),
      ghost(0.7, MOTIF[0], 0.3, 0.12),
      ghost(0.85, MOTIF[1], 0.4, 0.12),
    ],
  },
};
