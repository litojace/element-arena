/**
 * Glacelle: a sea angel from the ice shelf. Glassy, crystalline, a cold
 * breath; its motif is a falling minor third, B6 then G#6 ("ting-ting").
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, glass, noise, ping, thump, tone } from "./instruments";

/** Glacelle's motif: a falling minor third, B6 then G#6. */
const MOTIF = [1976, 1661] as const;

export const GLACELLE: Record<string, SfxRecipe> = {
  // A crystal "tink".
  "rime-shard": {
    gain: 1.57,
    layers: [
      ...glass(2490, 0, 0.12, 0.3),
      crack(0, 0.03, 0.2, 7000),
      noise("highpass", 6000, 8000, 0.1, 0.08),
    ],
  },
  // Ice cracks and creaks underfoot, a glassy slide down.
  "black-ice": {
    gain: 2.5,
    layers: [
      crack(0, 0.05, 0.35, 5000),
      tone("triangle", 1900, 650, 0.38, 0.25, { attack: 0.01 }),
      noise("bandpass", 900, 600, 0.45, 0.45, {
        q: 2.5,
        flutter: { rate: 28, depth: 0.8 },
      }),
      ...glass(1320, 0.05, 0.3, 0.12),
    ],
  },
  // A shimmer grows, then freezes with a crack and the motif.
  "frost-bloom": {
    gain: 2.51,
    layers: [
      tone("sine", 1200, 2600, 0.4, 0.3, {
        attack: 0.08,
        flutter: { rate: 18, depth: 0.6 },
      }),
      noise("highpass", 5000, 9000, 0.42, 0.2, {
        attack: 0.1,
        flutter: { rate: 24, depth: 0.7 },
      }),
      crack(0.38, 0.06, 0.25, 4500),
      ...glass(MOTIF[0], 0.38, 0.4, 0.14),
      ...glass(MOTIF[1], 0.46, 0.45, 0.12),
    ],
  },
  // A long, cold breath with a faint whistle in it.
  "frost-breath": {
    gain: 1.99,
    layers: [
      noise("bandpass", 2500, 5500, 0.45, 0.45, {
        attack: 0.03,
        hold: 0.4,
        q: 1.2,
        flutter: { rate: 11, depth: 0.3 },
      }),
      noise("highpass", 7000, 9000, 0.4, 0.12, { attack: 0.05, hold: 0.3 }),
      tone("sine", 1500, 1350, 0.4, 0.07, {
        attack: 0.05,
        hold: 0.4,
        wobble: { rate: 6, depth: 0.02 },
      }),
      ping(2960, 0, 0.12, 0.08),
    ],
  },
  // Ultimate: the first gust freezes (crack), the blizzard howls, the motif rings.
  whiteout: {
    gain: 2.47,
    layers: [
      crack(0.05, 0.08, 0.35, 4000),
      thump(240, 50, 0.05, 0.6, 0.15),
      noise("bandpass", 600, 2000, 1.3, 0.8, {
        attack: 0.2,
        hold: 0.3,
        q: 1.2,
        flutter: { rate: 7, depth: 0.4 },
      }),
      tone("sine", 700, 980, 1.2, 0.15, {
        attack: 0.25,
        hold: 0.3,
        wobble: { rate: 5, depth: 0.04 },
      }),
      ...glass(MOTIF[0], 0.1, 0.5, 0.18),
      ...glass(MOTIF[1], 0.2, 0.6, 0.16),
    ],
  },
};
