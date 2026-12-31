/**
 * The Vale's sounds, from chapter 1's sound notes
 * (docs/story/03-chapter-1.md on claude/story-design: "a low, slightly
 * flat hum; a breeze", "a long, comfortable snore", "a ground burst, then
 * dirt pattering down"). Any comic may play them.
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

export const VALE_CUES = {
  // The Vale's hum: two low tones a few hertz apart, so it beats (flat,
  // slightly wrong), swelling in and out. Quiet: low sines carry far more
  // energy than they sound, and at +8 dB it out-weighed the KRUMP by 11 dB
  // (recorded RMS, 18 Dec); the test holds it under the burst.
  hum: {
    recording: "story-hum",
    clear: 2000,
    recipe: {
      gain: fromDb(-6),
      layers: [
        {
          tone: "sine",
          from: 112,
          to: 108,
          length: 1.5,
          attack: 0.45,
          hold: 0.3,
          level: 0.3,
        },
        {
          tone: "sine",
          from: 115.5,
          to: 111,
          length: 1.5,
          attack: 0.45,
          hold: 0.3,
          level: 0.22,
          wobble: { rate: 3, depth: 0.012 },
        },
        {
          tone: "triangle",
          from: 224,
          to: 216,
          length: 1.4,
          attack: 0.5,
          level: 0.06,
        },
      ],
    },
  },
  // The sour note over the hum: two tones a little flatter, bending down,
  // at the hum's loudest level.
  sour: {
    recording: "story-sour",
    clear: 1500,
    recipe: {
      gain: fromDb(5),
      layers: [
        {
          tone: "sine",
          from: 112,
          to: 101,
          length: 0.9,
          attack: 0.05,
          level: 0.3,
        },
        {
          tone: "sine",
          from: 116.5,
          to: 104,
          length: 0.9,
          attack: 0.05,
          level: 0.22,
          wobble: { rate: 5, depth: 0.02 },
        },
      ],
    },
  },
  // A breeze across the road: a soft rush of air, once.
  breeze: {
    recording: "story-breeze",
    recipe: {
      gain: fromDb(2),
      layers: [
        {
          noise: true,
          length: 1.5,
          attack: 0.55,
          hold: 0.2,
          level: 0.16,
          filter: { type: "bandpass", from: 700, to: 1400, q: 0.8 },
          flutter: { rate: 2.5, depth: 0.35 },
        },
      ],
    },
  },
  // A long, comfortable snore: a low rumble drawn in, then let out.
  snore: {
    recording: "story-snore",
    recipe: {
      gain: fromDb(5),
      layers: [
        {
          noise: true,
          length: 0.9,
          attack: 0.5,
          level: 0.22,
          filter: { type: "lowpass", from: 380, to: 520, q: 1.6 },
          flutter: { rate: 24, depth: 0.6 },
        },
        {
          tone: "sawtooth",
          from: 74,
          to: 82,
          length: 0.9,
          attack: 0.5,
          level: 0.05,
          filter: { type: "lowpass", from: 300, to: 300, q: 0.7 },
        },
        {
          noise: true,
          at: 0.85,
          length: 0.7,
          attack: 0.08,
          level: 0.12,
          filter: { type: "bandpass", from: 900, to: 500, q: 0.9 },
        },
      ],
    },
  },
  // The ground bursts open: a deep thump with a crunch of earth.
  burst: {
    recording: "story-burst",
    recipe: {
      gain: fromDb(0),
      layers: [
        { tone: "sine", from: 140, to: 38, length: 0.45, level: 0.5 },
        {
          noise: true,
          length: 0.5,
          attack: 0.005,
          level: 0.4,
          filter: { type: "lowpass", from: 2400, to: 260, q: 0.8 },
        },
        {
          noise: true,
          at: 0.02,
          length: 0.22,
          level: 0.18,
          filter: { type: "bandpass", from: 1500, to: 700, q: 1.2 },
        },
      ],
    },
  },
  // Dirt pattering down after it: a few small falls.
  patter: {
    recording: "story-patter",
    recipe: {
      gain: fromDb(5),
      layers: [0, 0.13, 0.31, 0.46, 0.68, 0.9].map((at, i) => ({
        noise: true as const,
        at,
        length: 0.07,
        attack: 0.003,
        level: 0.16 - i * 0.015,
        filter: { type: "bandpass" as const, from: 2600, to: 1400, q: 1.3 },
      })),
    },
  },
} satisfies Record<string, CueSpec>;
