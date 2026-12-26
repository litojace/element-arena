/**
 * Terradon: a sleepy boulder tortoise, Earth, the tank. Big, slow rocky
 * thuds, shell knocks and a yawn; its motif is a low drum, "bom-bom".
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, noise, thump, tone } from "./instruments";

export const TERRADON: Record<string, SfxRecipe> = {
  // A rocky thud and gravel.
  "boulder-swipe": {
    gain: 1.82,
    layers: [
      thump(260, 80, 0, 0.12, 0.45),
      noise("bandpass", 900, 400, 0.12, 0.35, {
        flutter: { rate: 40, depth: 0.4 },
      }),
      tone("triangle", 600, 450, 0.05, 0.15),
    ],
  },
  // The shell knocks "tok-tok" and rolls off.
  "shell-ricochet": {
    gain: 3.51,
    layers: [
      thump(240, 90, 0, 0.1, 0.15),
      tone("triangle", 900, 700, 0.04, 0.5),
      tone("triangle", 1000, 780, 0.04, 0.48, { at: 0.12 }),
      noise("lowpass", 1600, 600, 0.4, 0.6, {
        attack: 0.05,
        flutter: { rate: 22, depth: 0.4 },
      }),
    ],
  },
  // A snug "clunk" into the shell, and a sleepy "mmm".
  "shell-up": {
    gain: 1.55,
    layers: [
      thump(300, 110, 0, 0.1, 0.4),
      tone("triangle", 700, 500, 0.06, 0.3),
      noise("lowpass", 800, 300, 0.15, 0.2),
      tone("triangle", 330, 300, 0.45, 0.2, {
        at: 0.08,
        hold: 0.4,
        wobble: { rate: 3, depth: 0.02 },
      }),
    ],
  },
  // The ground cracks and rumbles.
  aftershock: {
    gain: 2.14,
    layers: [
      crack(0, 0.05, 0.4, 2500),
      thump(200, 45, 0, 0.4, 0.15),
      noise("lowpass", 1400, 300, 0.6, 0.8, {
        attack: 0.05,
        hold: 0.3,
        flutter: { rate: 12, depth: 0.6 },
      }),
      tone("sawtooth", 60, 55, 0.6, 0.3, {
        filter: { type: "lowpass", from: 400, to: 300 },
        flutter: { rate: 9, depth: 0.6 },
      }),
    ],
  },
  // Ultimate: a big yawn rises, then the mountain wakes: "bom-bom" and a roar.
  "mountain-wake": {
    gain: 3.2,
    layers: [
      tone("sawtooth", 150, 260, 0.5, 0.3, {
        attack: 0.1,
        filter: { type: "lowpass", from: 600, to: 1500 },
        wobble: { rate: 4, depth: 0.03 },
      }),
      thump(220, 45, 0.45, 0.6, 0.2),
      tone("triangle", 540, 400, 0.1, 0.3, { at: 0.45 }),
      tone("triangle", 540, 400, 0.1, 0.3, { at: 0.65 }),
      noise("lowpass", 2000, 300, 0.8, 0.75, {
        at: 0.45,
        flutter: { rate: 14, depth: 0.5 },
      }),
    ],
  },
};
