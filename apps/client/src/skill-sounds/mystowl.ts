/**
 * Mystowl: a floating three-eyed owl, Psychic: slow, heavy, it sees it all
 * coming. Eerie held tones, warbles and a soft owl's "hoo"; its motif is
 * two low hoots ("hoo-hoo").
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe, ToneLayer } from "../sfx";
import { crack, glass, noise, ping, thump, tone } from "./instruments";

/** An owl's soft hoot, falling a little. */
const hoot = (at: number, hz: number, level: number): ToneLayer =>
  tone("triangle", hz, hz * 0.9, 0.2, level, {
    at,
    attack: 0.03,
    wobble: { rate: 5, depth: 0.01 },
  });
/** Mystowl's motif: two hoots, the second lower. */
const MOTIF = [520, 466] as const;

export const MYSTOWL: Record<string, SfxRecipe> = {
  // A soft psychic warble.
  "mind-dart": {
    gain: 2.07,
    layers: [
      tone("triangle", 1175, 1400, 0.12, 0.3, {
        wobble: { rate: 14, depth: 0.04 },
      }),
      ping(2349, 0.02, 0.08, 0.1),
      noise("bandpass", 2200, 3000, 0.08, 0.1, { q: 3 }),
    ],
  },
  // A zap, then an eerie held fifth.
  "third-eye-ray": {
    gain: 1.29,
    layers: [
      crack(0, 0.03, 0.25, 5000),
      tone("triangle", 880, 880, 0.45, 0.25, {
        attack: 0.01,
        hold: 0.5,
        wobble: { rate: 6.5, depth: 0.03 },
      }),
      tone("sine", 1318, 1320, 0.45, 0.15, { hold: 0.5 }),
      noise("bandpass", 3000, 2500, 0.4, 0.12, { q: 4, hold: 0.4 }),
    ],
  },
  // A push, then "shhh", falling to quiet.
  hush: {
    gain: 1.32,
    layers: [
      thump(350, 100, 0, 0.12, 0.3),
      noise("highpass", 2500, 5000, 0.4, 0.5, { attack: 0.02 }),
      tone("sine", 700, 350, 0.35, 0.15),
    ],
  },
  // Two soft wing flaps fold shut, a glassy guard hums.
  "wing-cloak": {
    gain: 2.11,
    layers: [
      noise("bandpass", 900, 500, 0.1, 0.35),
      noise("bandpass", 900, 500, 0.1, 0.35, { at: 0.1 }),
      ...glass(1175, 0.15, 0.45, 0.15),
      tone("triangle", 587, 587, 0.4, 0.12, { at: 0.15, hold: 0.4 }),
    ],
  },
  // Ultimate: two chords swirl against each other under the hoots.
  "mind-maze": {
    gain: 2.34,
    layers: [
      hoot(0, MOTIF[0], 0.3),
      hoot(0.28, MOTIF[1], 0.3),
      tone("triangle", 587, 880, 1.0, 0.18, {
        wobble: { rate: 3, depth: 0.12 },
      }),
      tone("triangle", 740, 554, 1.0, 0.15, {
        wobble: { rate: 4, depth: 0.1 },
      }),
      noise("bandpass", 2000, 800, 1.0, 0.15, {
        q: 3,
        flutter: { rate: 5, depth: 0.6 },
      }),
      ping(1760, 0.6, 0.5, 0.1),
    ],
  },
};
