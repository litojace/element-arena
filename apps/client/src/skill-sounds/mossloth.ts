/**
 * Mossloth: a three-toed sloth with a moss garden on its back, the time
 * gardener: slooow and lazy. A lazy "ptoo", sprouting pops, a slowing
 * tick-tock; its motif is a slow third down, G5 then E5.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { noise, ping, thump, tone } from "./instruments";

/** Mossloth's motif: a slow third down, G5 then E5. */
const MOTIF = [784, 659] as const;

export const MOSSLOTH: Record<string, SfxRecipe> = {
  // A lazy "ptoo" and a seed's knock.
  "seed-spit": {
    gain: 2.99,
    layers: [
      noise("bandpass", 1500, 800, 0.08, 0.3),
      tone("triangle", 600, 450, 0.06, 0.25),
    ],
  },
  // A seed goes in, sprouts up with a little pop.
  seedling: {
    gain: 3.16,
    layers: [
      thump(400, 180, 0, 0.06, 0.25),
      tone("sine", 300, 900, 0.15, 0.2, { at: 0.05 }),
      noise("highpass", 3000, 5000, 0.1, 0.12, {
        at: 0.12,
        flutter: { rate: 16, depth: 0.7 },
      }),
      ping(1568, 0.18, 0.2, 0.1),
    ],
  },
  // Tick... tock...... tick: time slows, a tape winding down.
  "sloth-time": {
    gain: 2.26,
    layers: [
      tone("triangle", 1200, 1200, 0.04, 0.3),
      tone("triangle", 900, 900, 0.04, 0.28, { at: 0.2 }),
      tone("triangle", 1150, 1100, 0.05, 0.26, { at: 0.45 }),
      tone("triangle", 850, 820, 0.06, 0.24, { at: 0.75 }),
      tone("sine", 600, 300, 0.9, 0.15, {
        attack: 0.1,
        wobble: { rate: 3, depth: 0.05 },
      }),
    ],
  },
  // A lazy swoop both ways.
  "lazy-swap": {
    gain: 2.37,
    layers: [
      tone("sine", 900, 400, 0.35, 0.2, {
        attack: 0.08,
        wobble: { rate: 4, depth: 0.03 },
      }),
      tone("sine", 400, 900, 0.35, 0.14, { at: 0.05, attack: 0.08 }),
      noise("bandpass", 600, 1800, 0.35, 0.25, { attack: 0.1 }),
      ping(MOTIF[1], 0.3, 0.3, 0.1),
    ],
  },
  // Ultimate: the garden swells, sprouts pop, the motif slowly.
  overgrowth: {
    gain: 3.06,
    layers: [
      thump(220, 60, 0, 0.25, 0.25),
      noise("bandpass", 1500, 3500, 1.2, 0.35, {
        attack: 0.3,
        flutter: { rate: 12, depth: 0.6 },
      }),
      tone("triangle", 330, 660, 1.1, 0.18, { attack: 0.3 }),
      tone("sine", 600, 1400, 0.1, 0.15, { at: 0.25 }),
      tone("sine", 700, 1600, 0.1, 0.15, { at: 0.45 }),
      ping(MOTIF[0], 0.4, 0.5, 0.14),
      ping(MOTIF[1], 0.65, 0.6, 0.14),
    ],
  },
};
