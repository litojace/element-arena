/**
 * Chapter 4's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_4_SHEETS = {
  "ch4.opening": {
    previously: {
      silent: "A memory: only its words are heard.",
    },
    "last-word": {
      soft: 0.5,
    },
  },
  "ch4.bridge": {
    "didnt-see": {
      soft: 0.7,
    },
    "sit-still": {
      soft: 0.6,
    },
  },
  "ch4.nest": {
    "just-keep-going": { plain: "Two friends say what they never said." },
    "get-out": {
      soft: 0.6,
    },
    "the-dreamer": {
      soft: 0.7,
    },
  },
  "ch4.morning": {
    "cant-shake": {
      hush: [
        {
          at: 2200,
          why: "“Loud. Wrong.” The morning stops for it.",
        },
      ],
    },
    "it-hid": {
      silent: "What hid is still out there: nothing covers the line.",
    },
  },
  "ch4.evening": {
    "nobodys-slept": { plain: "Nobody has slept in weeks: it is no joke." },
    "hear-nothing": {
      hush: [
        {
          at: 2600,
          why: "“And hear nothing”: this is what that would be.",
        },
      ],
    },
    "nothing-at-all": {
      silent: "Nothing. At all.",
    },
    "the-wrong-note": {
      soft: 0.4,
    },
    "are-you-in": {
      hush: [
        {
          at: 1200,
          until: 3400,
          why: "Mystowl takes too long to answer.",
        },
      ],
    },
  },
} satisfies Record<string, ComicSheet>;
