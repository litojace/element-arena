/**
 * Astrabun: a moon rabbit with a mochi mallet, the blink duelist. Bouncy:
 * mallet "bonk"s, squishy mochi and spacey "boing"s; its motif is an
 * octave "boing", C5 up to C6.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { noise, ping, thump, tone } from "./instruments";

/** A springy "boing" from one pitch to another. */
const boing = (
  at: number,
  from: number,
  to: number,
  length: number,
  level: number,
): ToneLayer =>
  tone("sine", from, to, length, level, {
    at,
    wobble: { rate: 18, depth: 0.08 },
  });
/** Astrabun's motif: an octave boing, C5 to C6. */
const MOTIF = [523, 1046] as const;

export const ASTRABUN: Record<string, SfxRecipe> = {
  // A hollow mallet "bonk".
  "mallet-bop": {
    gain: 1.21,
    layers: [
      tone("triangle", 700, 420, 0.08, 0.4),
      thump(400, 160, 0, 0.07, 0.3),
      noise("bandpass", 1500, 800, 0.04, 0.2),
    ],
  },
  // A spacey "boing" up, a sparkle and a soft landing.
  "moon-hop": {
    gain: 2.69,
    layers: [
      boing(0, MOTIF[0], MOTIF[1], 0.15, 0.25),
      noise("highpass", 4000, 8000, 0.15, 0.15, { at: 0.1 }),
      thump(500, 150, 0.16, 0.07, 0.3),
      ping(2093, 0.16, 0.2, 0.1),
    ],
  },
  // A squishy pound of mochi.
  "mochi-pound": {
    gain: 1.9,
    layers: [
      thump(320, 90, 0, 0.12, 0.45),
      noise("lowpass", 1200, 400, 0.1, 0.35),
      tone("sine", 260, 180, 0.1, 0.2, { wobble: { rate: 30, depth: 0.1 } }),
      tone("triangle", 700, 420, 0.05, 0.2),
    ],
  },
  // A sticky "splat" and a gloopy stretch.
  "sticky-mochi": {
    gain: 2.91,
    layers: [
      noise("bandpass", 1200, 600, 0.12, 0.35, { q: 2 }),
      tone("sine", 400, 250, 0.15, 0.2, { wobble: { rate: 25, depth: 0.12 } }),
      tone("sine", 300, 600, 0.05, 0.15, { at: 0.1 }),
    ],
  },
  // Ultimate: rising to the moon, then a giant "BOING" crash.
  "full-moon": {
    gain: 2.18,
    layers: [
      tone("sine", 400, 1600, 0.5, 0.2, { attack: 0.1 }),
      noise("bandpass", 500, 3000, 0.5, 0.3, { attack: 0.2 }),
      thump(260, 45, 0.55, 0.6, 0.35),
      noise("lowpass", 2500, 300, 0.6, 0.5, {
        at: 0.55,
        flutter: { rate: 15, depth: 0.4 },
      }),
      boing(0.55, MOTIF[0], MOTIF[1], 0.2, 0.25),
      ping(2093, 0.7, 0.4, 0.12),
    ],
  },
};
