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
    reply: { soft: 0.7 },
  },
  "ch2.ice": {
    "not-mean": { soft: 0.8 },
    alone: { soft: 0.5 },
  },
  "ch2.reeds": {
    "the-note": { cues: [{ at: 450, cue: "cardTurn" }] },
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
    sorry: { soft: 0.7 },
    "went-dark": {
      hush: [
        {
          at: 3000,
          until: 4300,
          why: "The last lantern goes: the night listens.",
        },
      ],
    },
    coming: { soft: 0.6 },
  },
} as const satisfies Record<string, ComicSheet>;
