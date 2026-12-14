/**
 * Lumoth: a fluffy moth shedding glowing dust, Light, balanced at every
 * range. Soft wing flutter and glitter; its motif is a twinkling major
 * third, E6 then G#6.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { glass, noise, ping, thump, tone } from "./instruments";

/** Lumoth's motif: a major third up, E6 then G#6. */
const MOTIF = [1319, 1661] as const;

export const LUMOTH: Record<string, SfxRecipe> = {
  // A little star twinkles.
  glint: {
    gain: 2.09,
    layers: [
      ping(2637, 0, 0.1, 0.25),
      ping(3520, 0.03, 0.08, 0.12),
      noise("highpass", 7000, 9000, 0.06, 0.1),
    ],
  },
  // A wing flap and five motes sparkling out.
  "wing-dust": {
    gain: 2.98,
    layers: [
      noise("bandpass", 1200, 2500, 0.3, 0.5, {
        flutter: { rate: 28, depth: 0.8 },
      }),
      ping(2093, 0, 0.1, 0.3),
      ping(2637, 0.05, 0.1, 0.3),
      ping(2349, 0.1, 0.1, 0.3),
      ping(2794, 0.15, 0.1, 0.3),
      ping(3136, 0.2, 0.12, 0.3),
    ],
  },
  // The eyespots flash: a snap up and a bright "pwing".
  "eyespot-flash": {
    gain: 2.43,
    layers: [
      thump(500, 200, 0, 0.06, 0.25),
      tone("triangle", 1200, 2400, 0.08, 0.3),
      noise("highpass", 3000, 7000, 0.12, 0.35, { attack: 0.002 }),
      ...glass(MOTIF[1], 0.05, 0.35, 0.2),
    ],
  },
  // A warm hum swells, the wings speed up, the motif lights.
  kindle: {
    gain: 2.13,
    layers: [
      tone("sawtooth", 220, 330, 0.5, 0.2, {
        attack: 0.15,
        hold: 0.3,
        filter: { type: "lowpass", from: 800, to: 2400 },
      }),
      noise("bandpass", 1000, 2500, 0.45, 0.2, {
        attack: 0.1,
        flutter: { rate: 24, depth: 0.6 },
      }),
      ping(MOTIF[0], 0.25, 0.25, 0.14),
      ping(MOTIF[1], 0.33, 0.3, 0.14),
    ],
  },
  // Ultimate: a glow pulses and draws in, rising to the motif.
  "radiant-flare": {
    gain: 3.09,
    layers: [
      tone("sine", 600, 1400, 0.9, 0.35, {
        attack: 0.3,
        flutter: { rate: 6, depth: 0.6 },
      }),
      noise("highpass", 4000, 8000, 0.9, 0.25, {
        attack: 0.3,
        flutter: { rate: 20, depth: 0.6 },
      }),
      noise("bandpass", 600, 1800, 0.8, 0.4, {
        attack: 0.2,
        flutter: { rate: 6, depth: 0.7 },
      }),
      ping(MOTIF[0], 0.85, 0.45, 0.25),
      ping(MOTIF[1], 0.92, 0.55, 0.25),
      ping(MOTIF[1] * 2, 0.98, 0.4, 0.08),
    ],
  },
};
