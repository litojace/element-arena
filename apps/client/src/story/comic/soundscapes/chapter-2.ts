/**
 * Chapter 2's sounds, page by page, where they are more than their
 * backdrop's place (chapter-1.ts says how to read one).
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_2_SHEETS = {
  "ch2.opening": {
    previously: {
      silent:
        "A memory: only what it remembers is heard, the water in the well.",
    },
    decree: { cues: [{ at: 3250, cue: "cardTurn" }] },
    reply: { soft: 0.7 },
  },
  "ch2.wreck": {
    "the-scroll": { cues: [{ at: 2000, cue: "cardTurn", volume: 0.8 }] },
  },
  "ch2.ice": {
    "not-mean": { soft: 0.8 },
    alone: { soft: 0.5 },
  },
  "ch2.reeds": {
    "the-note": { cues: [{ at: 450, cue: "cardTurn", volume: 0.8 }] },
    "came-by-itself": { cues: [{ at: 700, cue: "leavesStir" }] },
  },
  "ch2.practice": {
    "nobody-laugh": {
      hush: [
        { at: 1500, until: 3200, why: "Three faces trying not to laugh." },
      ],
    },
  },
  "ch2.idol": {
    "not-related": {
      hush: [{ at: 1000, why: "It looks at them. Nobody blinks." }],
    },
  },
  "ch2.ending": {
    "everybody-leaves": {
      silent: "The tide is out, and it has taken its sound with it.",
    },
    "send-them-away": {
      silent: "Tidelotl alone: the sea it sent away is not heard.",
    },
    // The sea comes back here, slowly. Tidefin wades there and back, and
    // they sit: 3500, 4300, 5000.
    "nobody-left": {
      cues: [
        {
          at: 600,
          cue: "paddle",
          volume: 0.7,
          repeat: { times: 4, every: 270 },
        },
        { at: 2450, cue: "paddle", repeat: { times: 4, every: 250 } },
        { at: 3600, cue: "sitDown" },
        { at: 4400, cue: "sitDown", semitones: 2, volume: 0.8 },
        { at: 5100, cue: "sitDown", semitones: 1, volume: 0.8 },
      ],
    },
    sorry: { soft: 0.7 },
    "note-to-self": { cues: [{ at: 350, cue: "cardTurn" }] },
    "went-dark": {
      hush: [
        {
          at: 3000,
          until: 4300,
          why: "The last lantern goes: the night listens.",
        },
      ],
    },
    // Tidefin climbs into the boat's bow.
    "who-stays": { cues: [{ at: 350, cue: "pawOnWood" }] },
    coming: { soft: 0.6 },
  },
} as const satisfies Record<string, ComicSheet>;
