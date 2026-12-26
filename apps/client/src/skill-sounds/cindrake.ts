/**
 * Cindrake: a stout magma newt, Fire, small but spicy and best up close.
 * Hot snaps, flaring "fwash"es, lava "blorp"s and sizzle; its motif is a
 * rising fifth, G5 then D6 ("ta-DA").
 * One cast sound per skill, by ability id (skill-sounds/index.ts).
 */
import type { SfxRecipe } from "../sfx";
import { crack, noise, ping, thump, tone } from "./instruments";

/** Cindrake's motif: a rising fifth, G5 then D6. */
const MOTIF = [784, 1175] as const;

export const CINDRAKE: Record<string, SfxRecipe> = {
  // A hot snap up close.
  "cinder-snap": {
    gain: 1.5,
    layers: [
      crack(0, 0.04, 0.35, 3500),
      noise("bandpass", 1800, 800, 0.1, 0.3, {
        flutter: { rate: 23, depth: 0.6 },
      }),
      thump(400, 180, 0, 0.07, 0.3),
    ],
  },
  // A crest of flame flares out: "FWASH", with the motif on top.
  "crest-flare": {
    gain: 2.92,
    layers: [
      noise("bandpass", 800, 3000, 0.35, 0.5, {
        attack: 0.02,
        hold: 0.3,
        flutter: { rate: 20, depth: 0.5 },
      }),
      tone("sawtooth", 160, 240, 0.35, 0.25, {
        filter: { type: "lowpass", from: 1200, to: 2400 },
      }),
      ping(MOTIF[0], 0.02, 0.15, 0.1),
      ping(MOTIF[1], 0.08, 0.2, 0.1),
    ],
  },
  // A rising leap, then the landing erupts: a splat and lava "blorp-blorp".
  "magma-leap": {
    gain: 2.69,
    layers: [
      noise("bandpass", 400, 2400, 0.3, 0.35, { attack: 0.06 }),
      tone("sine", 300, 700, 0.28, 0.15, { attack: 0.03 }),
      thump(260, 60, 0.3, 0.25, 0.35),
      tone("sine", 200, 500, 0.08, 0.2, { at: 0.34 }),
      tone("sine", 260, 620, 0.08, 0.18, { at: 0.42 }),
      noise("bandpass", 1500, 800, 0.3, 0.25, {
        at: 0.3,
        flutter: { rate: 23, depth: 0.6 },
      }),
    ],
  },
  // The ground splits twice, then heat rumbles and sizzles.
  "heat-cracks": {
    gain: 2.35,
    layers: [
      crack(0, 0.06, 0.4, 3000),
      crack(0.09, 0.05, 0.3, 2500),
      tone("sawtooth", 80, 110, 0.5, 0.25, {
        attack: 0.05,
        hold: 0.4,
        filter: { type: "lowpass", from: 600, to: 1000 },
        flutter: { rate: 18, depth: 0.5 },
      }),
      noise("highpass", 3000, 4500, 0.5, 0.25, {
        at: 0.05,
        hold: 0.3,
        flutter: { rate: 35, depth: 0.8 },
      }),
    ],
  },
  // Ultimate: a pillar of fire roars up and holds, the motif ringing.
  "sunfire-pillar": {
    gain: 3.05,
    layers: [
      thump(200, 50, 0, 0.4, 0.2),
      noise("bandpass", 300, 2500, 1.2, 0.55, {
        attack: 0.25,
        hold: 0.4,
        flutter: { rate: 16, depth: 0.5 },
      }),
      tone("sawtooth", 70, 140, 1.2, 0.3, {
        attack: 0.2,
        hold: 0.4,
        filter: { type: "lowpass", from: 500, to: 1800 },
      }),
      noise("highpass", 4500, 3000, 0.9, 0.12, {
        at: 0.3,
        flutter: { rate: 40, depth: 0.8 },
      }),
      ping(MOTIF[0], 0.3, 0.4, 0.13),
      ping(MOTIF[1], 0.42, 0.6, 0.13),
    ],
  },
};
