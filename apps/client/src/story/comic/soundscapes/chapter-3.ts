/**
 * Chapter 3's sounds, page by page, where they are more than their
 * backdrop's place (chapter-1.ts says how to read one). By name: its comics
 * may join a build after these lines do.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_3_SHEETS = {
  "ch3.opening": {
    previously: { silent: "A memory: only its words are heard." },
    "last-flame": {
      hush: [
        {
          at: 700,
          until: 1800,
          why: "The last flame goes out, and the dark comes in.",
        },
      ],
    },
    boo: {
      hush: [{ at: 0, until: 550, why: "Something is about to jump out." }],
    },
  },
  "ch3.wick": {
    lamplighter: { soft: 0.7 },
  },
  "ch3.hint": {
    "bring-a-light": { soft: 0.6 },
  },
  "ch3.roof": {
    properly: { soft: 0.7 },
    "the-lost-one": { soft: 0.5 },
    "after-found": { silent: "“…Oh.” Nothing else needs to be heard." },
  },
  "ch3.gardener": {
    // Into the maze, with eyes in its hedges: a crow, twice, then nothing.
    // (Near a bubble's pop, or a phone loses it; owner, 31 Dec: "còn hơi nhỏ".)
    "stay-in-my-light": {
      place: "gardens-maze",
      cues: [{ at: 1100, cue: "farCrow", volume: 0.8 }],
    },
  },
  "ch3.gate": {
    "it-is-scary": { soft: 0.6 },
    "it-grew-hands": { soft: 0.6 },
  },
  "ch3.yard": {
    "shine-the-light": { soft: 0.5 },
    boo: {
      hush: [{ at: 0, until: 1900, why: "A yard full of cats, deciding." }],
    },
  },
  "ch3.shadow": {
    "which-one": { silent: "One small voice, after all that purring." },
    "a-spare-me": { soft: 0.5 },
    "thats-you": { soft: 0.7 },
    "one-inkpurr": { soft: 0.7 },
  },
  "ch3.yawn": {
    alone: { soft: 0.6 },
  },
} as const satisfies Record<string, ComicSheet>;
