/**
 * Auralynx: a crystal-fisted lynx monk, Aura: calm, patient, brutal on
 * careless attacks. Struck crystal and a temple gong; its motif is a low
 * fifth, C5 and G5, rung like a gong.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, glass, noise, thump, tone } from "./instruments";

/** Auralynx's motif: a gong's fifth, C5 then G5. */
const MOTIF = [523, 784] as const;

export const AURALYNX: Record<string, SfxRecipe> = {
  // A crystal knuckle knocks.
  "prism-jab": {
    gain: 1.41,
    layers: [
      thump(500, 220, 0, 0.06, 0.35),
      ...glass(1568, 0, 0.1, 0.18),
      crack(0, 0.02, 0.15, 6000),
    ],
  },
  // A ringing crystal shard.
  "prism-shot": {
    gain: 2.48,
    layers: [
      tone("triangle", 2093, 1568, 0.15, 0.3),
      ...glass(2637, 0.02, 0.25, 0.15),
      noise("highpass", 5000, 3000, 0.12, 0.15),
    ],
  },
  // A heavy paw smash: a crack, and shards ringing out.
  "shatter-paw": {
    gain: 1.22,
    layers: [
      thump(320, 60, 0, 0.25, 0.35),
      crack(0, 0.08, 0.6, 3000),
      ...glass(1175, 0.01, 0.35, 0.2),
      ...glass(1661, 0.03, 0.3, 0.14),
      noise("bandpass", 2500, 600, 0.25, 0.3, {
        flutter: { rate: 30, depth: 0.6 },
      }),
    ],
  },
  // A vault, then the facets lock with a bright "shing" and hum.
  "facet-guard": {
    gain: 1.8,
    layers: [
      noise("bandpass", 800, 3000, 0.15, 0.3),
      ...glass(1568, 0.12, 0.4, 0.2),
      ...glass(2349, 0.16, 0.4, 0.16),
      tone("triangle", 784, 784, 0.4, 0.12, { at: 0.12, hold: 0.3 }),
    ],
  },
  // Ultimate: the gong rings, crystals grow up and snap shut.
  "crystal-cage": {
    gain: 2.19,
    layers: [
      ...glass(MOTIF[0], 0, 1.2, 0.22),
      ...glass(MOTIF[1], 0.15, 1.1, 0.2),
      tone("triangle", 400, 1600, 0.6, 0.15, { attack: 0.1 }),
      noise("highpass", 4000, 8000, 0.6, 0.15, {
        attack: 0.2,
        flutter: { rate: 20, depth: 0.6 },
      }),
      crack(0.55, 0.07, 0.45, 4000),
    ],
  },
};
