/**
 * Pyranda: a red panda, Fire artillery. Warm "pomf"s out of a tube,
 * popcorn pops and crackle; its motif is a falling whistle.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { noise, thump, tone } from "./instruments";

export const PYRANDA: Record<string, SfxRecipe> = {
  // A soft "fwump" and a crackle.
  "ember-lob": {
    gain: 1.06,
    layers: [
      thump(320, 150, 0, 0.11, 0.45),
      noise("bandpass", 1600, 900, 0.1, 0.3, {
        flutter: { rate: 23, depth: 0.6 },
      }),
      tone("triangle", 880, 1100, 0.07, 0.1),
    ],
  },
  // "THOOMP" out of the tube, then a falling whistle as it arcs over walls.
  "chestnut-mortar": {
    gain: 1.97,
    layers: [
      thump(300, 60, 0, 0.2, 0.35),
      noise("lowpass", 2000, 400, 0.14, 0.55),
      tone("sine", 1700, 1050, 0.38, 0.2, {
        at: 0.08,
        attack: 0.03,
        wobble: { rate: 9, depth: 0.01 },
      }),
      noise("bandpass", 1800, 1200, 0.3, 0.12, {
        at: 0.08,
        flutter: { rate: 23, depth: 0.6 },
      }),
    ],
  },
  // A toss, then coals popping like popcorn on a sizzle.
  "hot-coals": {
    gain: 2.46,
    layers: [
      thump(260, 120, 0, 0.08, 0.3),
      tone("triangle", 1300, 700, 0.04, 0.25),
      tone("triangle", 1700, 900, 0.04, 0.2, { at: 0.07 }),
      tone("triangle", 1100, 600, 0.04, 0.2, { at: 0.13 }),
      tone("triangle", 1500, 800, 0.04, 0.18, { at: 0.2 }),
      noise("highpass", 3500, 5000, 0.45, 0.3, {
        at: 0.03,
        attack: 0.04,
        hold: 0.3,
        flutter: { rate: 35, depth: 0.8 },
      }),
    ],
  },
  // "FWOOM": a wall of flame rises and holds.
  "ember-curtain": {
    gain: 2.23,
    layers: [
      thump(180, 70, 0, 0.15, 0.35),
      noise("bandpass", 350, 2600, 0.55, 0.45, {
        attack: 0.05,
        hold: 0.3,
        q: 0.9,
        flutter: { rate: 20, depth: 0.5 },
      }),
      tone("sawtooth", 90, 130, 0.55, 0.3, {
        attack: 0.06,
        hold: 0.35,
        filter: { type: "lowpass", from: 700, to: 1400 },
      }),
      noise("highpass", 5000, 3500, 0.4, 0.12, {
        at: 0.12,
        flutter: { rate: 40, depth: 0.8 },
      }),
    ],
  },
  // Ultimate: the launcher loads, three big "pomf"s, whistles and a roar.
  "chestnut-storm": {
    gain: 2.79,
    layers: [
      noise("lowpass", 600, 2200, 0.28, 0.2, { attack: 0.1 }),
      thump(320, 60, 0.26, 0.22, 0.3),
      thump(300, 55, 0.4, 0.22, 0.3),
      thump(280, 50, 0.54, 0.26, 0.3),
      tone("sine", 1800, 900, 0.6, 0.18, {
        at: 0.3,
        wobble: { rate: 9, depth: 0.01 },
      }),
      noise("bandpass", 1600, 700, 0.8, 0.4, {
        at: 0.28,
        flutter: { rate: 23, depth: 0.6 },
      }),
      tone("sawtooth", 110, 60, 0.9, 0.2, {
        at: 0.28,
        filter: { type: "lowpass", from: 900, to: 300 },
      }),
    ],
  },
};
