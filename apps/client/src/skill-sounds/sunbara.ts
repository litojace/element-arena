/**
 * Sunbara: a capybara sunbathing with a glowing yuzu on its head, the
 * support: chill, warm and cosy. Warm pops, a bubbling spring, a dawn swell;
 * its motif is a soft major third up, C6 then E6.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { bubble, crack, glass, noise, ping, thump, tone } from "./instruments";

/** Sunbara's motif: a major third up, C6 then E6. */
const MOTIF = [1046, 1319] as const;

export const SUNBARA: Record<string, SfxRecipe> = {
  // A warm little pop.
  sunseed: {
    gain: 1.51,
    layers: [
      thump(500, 250, 0, 0.06, 0.3),
      ping(MOTIF[0], 0, 0.12, 0.2),
      noise("bandpass", 1500, 2500, 0.06, 0.15),
    ],
  },
  // A juicy "boing" and a splash of yuzu.
  "yuzu-toss": {
    gain: 2.06,
    layers: [
      tone("sine", 300, 700, 0.15, 0.3, { wobble: { rate: 18, depth: 0.06 } }),
      noise("bandpass", 3000, 1500, 0.12, 0.3, { at: 0.12 }),
      bubble(0.14, 900, 0.06, 0.2),
      ping(MOTIF[1], 0.18, 0.2, 0.12),
    ],
  },
  // A warm spring bubbles up, the motif over it. So cozy.
  "warm-spring": {
    gain: 3.76,
    layers: [
      noise("lowpass", 600, 1500, 0.55, 0.3, {
        attack: 0.1,
        hold: 0.3,
        flutter: { rate: 7, depth: 0.4 },
      }),
      bubble(0.05, 500, 0.07, 0.2),
      bubble(0.18, 620, 0.07, 0.2),
      bubble(0.31, 560, 0.07, 0.2),
      ping(MOTIF[0], 0.25, 0.35, 0.12),
      ping(MOTIF[1], 0.35, 0.4, 0.12),
    ],
  },
  // Dawn swells up, then a flash.
  daybreak: {
    gain: 1.98,
    layers: [
      tone("sine", 400, 1600, 0.25, 0.2, { attack: 0.2 }),
      noise("highpass", 2000, 8000, 0.3, 0.35, { attack: 0.2 }),
      crack(0.25, 0.04, 0.35, 5000),
      ...glass(MOTIF[0], 0.25, 0.4, 0.18),
    ],
  },
  // Ultimate: a warm chord swells along the link, glittering.
  sunlink: {
    gain: 2.4,
    layers: [
      tone("sawtooth", 262, 262, 1.1, 0.12, {
        attack: 0.3,
        hold: 0.4,
        filter: { type: "lowpass", from: 900, to: 900 },
      }),
      tone("sine", MOTIF[0], MOTIF[0], 1.2, 0.14, { attack: 0.3, hold: 0.4 }),
      tone("sine", MOTIF[1], MOTIF[1], 1.2, 0.12, {
        at: 0.1,
        attack: 0.3,
        hold: 0.4,
      }),
      tone("sine", 1568, 1568, 1.1, 0.1, { at: 0.2, attack: 0.3, hold: 0.4 }),
      noise("highpass", 5000, 8000, 1.0, 0.1, {
        attack: 0.3,
        flutter: { rate: 10, depth: 0.5 },
      }),
      ping(2093, 0.9, 0.4, 0.1),
    ],
  },
};
