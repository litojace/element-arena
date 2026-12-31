/**
 * Chapter 3's sounds, page by page, where they are more than their
 * backdrop's place (chapter-1.ts says how to read one). By name: its comics
 * may join a build after these lines do.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_3_SHEETS = {
  "ch3.opening": {
    previously: { silent: "A memory: only its words are heard." },
    // You leap ashore, down at 4080.
    gardens: { cues: [{ at: 4080, cue: "touchDown", volume: 0.8 }] },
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
  "ch3.gardener": {
    "one-in-the-maze": { cues: [{ at: 1500, cue: "cardTurn", volume: 0.7 }] },
    "under-a-cat": { cues: [{ at: 2600, cue: "leavesStir", volume: 0.7 }] },
  },
  "ch3.wick": {
    lamplighter: { soft: 0.7 },
  },
  "ch3.teahouse": {
    // The two Echoes hop on the table's boards while the teahouse shushes.
    quietly: {
      cues: [
        {
          at: 580,
          cue: "stepPlanks",
          volume: 0.8,
          repeat: { times: 5, every: 700 },
        },
      ],
    },
  },
  "ch3.hint": {
    "bring-a-light": { soft: 0.6 },
  },
  "ch3.workshop": {
    "a-tussle": { cues: [{ at: 1000, cue: "clothStir" }] },
  },
  "ch3.back-on": {
    "a-little-crooked/1": { cues: [{ at: 250, cue: "clothStir" }] },
  },
  "ch3.roof": {
    properly: { soft: 0.7 },
    "the-lost-one": { soft: 0.5 },
    "after-found": { silent: "“…Oh.” Nothing else needs to be heard." },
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
  "ch3.boat": {
    "it-waited": { cues: [{ at: 300, cue: "pawOnWood" }] },
  },
  "ch3.yawn": {
    alone: { soft: 0.6 },
  },
} as const satisfies Record<string, ComicSheet>;
