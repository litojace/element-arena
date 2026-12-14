/**
 * Tidefin: an axolotl duelist, Water, the fastest one here. Squirts,
 * splashes and bubbles; its motif is two quick bubbles rising ("bloop-bloop").
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { bubble, noise, thump, tone } from "./instruments";

/** Tidefin's motif: two bubbles, the second higher. */
const MOTIF = [600, 900] as const;

export const TIDEFIN: Record<string, SfxRecipe> = {
  // A quick squirt.
  "tide-needle": {
    gain: 1.93,
    layers: [
      noise("bandpass", 2500, 1200, 0.08, 0.51, { q: 1.5 }),
      bubble(0, 700, 0.06, 0.34),
    ],
  },
  // A gurgling slurp as it drains, bubbles rising up the line.
  "gill-siphon": {
    gain: 1.91,
    layers: [
      noise("bandpass", 600, 1800, 0.5, 0.59, {
        attack: 0.05,
        hold: 0.4,
        q: 2,
        flutter: { rate: 9, depth: 0.6 },
      }),
      tone("sine", 500, 300, 0.45, 0.2, {
        wobble: { rate: 8, depth: 0.05 },
      }),
      bubble(0.1, 500, 0.06, 0.31),
      bubble(0.22, 650, 0.06, 0.31),
      bubble(0.34, 800, 0.06, 0.31),
    ],
  },
  // A splashy swoosh and spray.
  "river-dash": {
    gain: 2.76,
    layers: [
      noise("bandpass", 500, 3500, 0.3, 0.77, { attack: 0.04 }),
      noise("highpass", 3000, 6000, 0.25, 0.34, {
        at: 0.05,
        flutter: { rate: 25, depth: 0.5 },
      }),
      bubble(0.2, 800, 0.07, 0.26),
    ],
  },
  // A double pops out ("pop-pop", the motif), then a dart away.
  "tide-double": {
    gain: 2.02,
    layers: [
      noise("bandpass", 2000, 1000, 0.06, 0.42),
      bubble(0, MOTIF[0], 0.07, 0.51),
      bubble(0.09, MOTIF[1], 0.07, 0.48),
      noise("bandpass", 1000, 3000, 0.2, 0.34, { at: 0.14 }),
      tone("sine", 1500, 2200, 0.25, 0.14, {
        at: 0.12,
        wobble: { rate: 12, depth: 0.03 },
      }),
    ],
  },
  // Ultimate: the wave swells, bubbles rise in it, then it crashes.
  "riptide-wave": {
    gain: 1.74,
    layers: [
      noise("lowpass", 400, 3000, 0.6, 0.85, { attack: 0.35 }),
      tone("sine", 300, 520, 0.6, 0.3, { attack: 0.3 }),
      bubble(0.2, MOTIF[0], 0.07, 0.34),
      bubble(0.3, MOTIF[1], 0.07, 0.34),
      noise("bandpass", 1500, 500, 0.7, 0.7, {
        at: 0.5,
        flutter: { rate: 12, depth: 0.4 },
      }),
      thump(260, 60, 0.5, 0.4, 0.2),
    ],
  },
};
