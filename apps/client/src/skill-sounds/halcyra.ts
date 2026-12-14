/**
 * Halcyra: a kingfisher focusing aura through a crystal beak, the
 * marksman. Precise and thin: whistling quills, a narrowing charge, a
 * piercing crack; its motif is a kingfisher's high "kee-kee".
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { crack, glass, noise, thump, tone } from "./instruments";

/** A kingfisher's "kee": a quick chirp up. */
const kee = (at: number, level: number): ToneLayer =>
  tone("sine", 2637, 3136, 0.06, level, { at, attack: 0.004 });

export const HALCYRA: Record<string, SfxRecipe> = {
  // A thin feather whistling through the air.
  "aura-quill": {
    gain: 2.85,
    layers: [
      noise("highpass", 3000, 6000, 0.08, 0.3),
      tone("sine", 2200, 1600, 0.08, 0.15),
    ],
  },
  // A heavy quill "thwack"s in and the leash rings.
  "pinning-quill": {
    gain: 2.02,
    layers: [
      noise("bandpass", 2500, 1200, 0.1, 0.3),
      thump(500, 200, 0.08, 0.08, 0.35),
      ...glass(1568, 0.08, 0.3, 0.15),
    ],
  },
  // A narrowing charge, then a crack and a beam's "zing".
  "focus-shot": {
    gain: 2.75,
    layers: [
      tone("sine", 1200, 2800, 0.35, 0.15, { attack: 0.25 }),
      noise("bandpass", 3000, 6000, 0.35, 0.1, { attack: 0.2, q: 4 }),
      crack(0.35, 0.05, 0.5, 5000),
      tone("triangle", 3000, 1500, 0.2, 0.25, { at: 0.35 }),
    ],
  },
  // A shimmer played backwards, then "kee-kee".
  "halcyon-rewind": {
    gain: 2.34,
    layers: [
      tone("sine", 2600, 1300, 0.35, 0.2, { attack: 0.25 }),
      noise("highpass", 8000, 3000, 0.35, 0.2, { attack: 0.3 }),
      kee(0.36, 0.2),
      kee(0.44, 0.2),
    ],
  },
  // Ultimate: "kee-kee", a long charge, then the lance pierces the court.
  "skyline-lance": {
    gain: 3.24,
    layers: [
      kee(0, 0.18),
      kee(0.09, 0.18),
      tone("triangle", 600, 2400, 0.8, 0.2, {
        attack: 0.6,
        wobble: { rate: 12, depth: 0.03 },
      }),
      noise("bandpass", 1500, 6000, 0.8, 0.25, { attack: 0.6, q: 2 }),
      crack(0.8, 0.08, 0.35, 5000),
      tone("sawtooth", 3000, 1200, 0.5, 0.2, {
        at: 0.8,
        filter: { type: "lowpass", from: 8000, to: 3000 },
      }),
      ...glass(2637, 0.8, 0.5, 0.15),
    ],
  },
};
