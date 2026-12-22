/**
 * Shadopus: a midnight octopus that vanishes in its own ink, the stealth
 * assassin. Wet "thwap"s, inky squirts and squelches; its motif is a slide
 * down, A5 to D5, sneaking away.
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { noise, thump, tone } from "./instruments";

/** Shadopus's motif: a slide down, A5 to D5. */
const slide = (at: number, level: number): ToneLayer =>
  tone("sine", 880, 587, 0.25, level, { at, attack: 0.02 });

export const SHADOPUS: Record<string, SfxRecipe> = {
  // A wet "thwap".
  "tentacle-lash": {
    gain: 2.75,
    layers: [
      noise("bandpass", 1800, 700, 0.08, 0.4, { q: 1.2 }),
      tone("sine", 500, 250, 0.06, 0.2, { wobble: { rate: 30, depth: 0.1 } }),
    ],
  },
  // An inky squirt and a gloop.
  "ink-jet": {
    gain: 2.82,
    layers: [
      noise("bandpass", 1200, 2500, 0.12, 0.6, { q: 2 }),
      tone("sine", 300, 180, 0.1, 0.3, { wobble: { rate: 25, depth: 0.1 } }),
    ],
  },
  // A swish and a sneaky stab.
  "ink-strike": {
    gain: 2.66,
    layers: [
      noise("highpass", 2500, 5000, 0.06, 0.3),
      thump(450, 150, 0.05, 0.06, 0.35),
      tone("sawtooth", 700, 300, 0.1, 0.12, {
        at: 0.05,
        filter: { type: "lowpass", from: 2000, to: 800 },
      }),
    ],
  },
  // An ink "poof", the motif sliding away, a glint as it vanishes.
  "ink-cloud": {
    gain: 3.16,
    layers: [
      noise("lowpass", 3000, 500, 0.4, 0.5, { attack: 0.005 }),
      slide(0.05, 0.18),
      noise("highpass", 5000, 8000, 0.3, 0.12, { at: 0.1, attack: 0.1 }),
    ],
  },
  // Ultimate: a squelchy grab, a hurl, and a slam where it lands.
  "kraken-grasp": {
    gain: 3.77,
    layers: [
      noise("bandpass", 900, 500, 0.2, 0.7, {
        q: 1.5,
        flutter: { rate: 30, depth: 0.6 },
      }),
      tone("sine", 250, 150, 0.25, 0.35, { wobble: { rate: 20, depth: 0.12 } }),
      noise("bandpass", 600, 3000, 0.4, 0.6, { at: 0.3, attack: 0.08 }),
      slide(0.3, 0.25),
      thump(260, 55, 0.7, 0.4, 0.3),
      noise("lowpass", 1500, 300, 0.4, 0.45, { at: 0.7 }),
    ],
  },
};
