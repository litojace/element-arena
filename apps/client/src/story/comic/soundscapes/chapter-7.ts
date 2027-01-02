/**
 * Chapter 7's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_7_SHEETS = {
  "ch7.opening": {
    "only-you": {
      silent: "A memory: only its words are heard.",
    },
    "sky-fight": {
      silent: "A memory: only its words are heard.",
    },
  },
  "ch7.listen": {
    "holding-on": { plain: "It says it of the Twins, and of itself." },
    out: {
      soft: 0.6,
    },
    "no-idea": {
      soft: 0.5,
    },
  },
  "ch7.tram": {
    secret: {
      silent: "Everybody looks at you, and you know.",
    },
    "being-weird": {
      soft: 0.5,
    },
  },
  "ch7.yard": {
    shush: {
      soft: 0.6,
    },
  },
  "ch7.beat": {
    "a-beat": {
      soft: 0.7,
    },
  },
  "ch7.ring": {
    "why-not-let-go": {
      soft: 0.6,
    },
    "we-know": {
      hush: [
        {
          at: 500,
          until: 2500,
          why: "They both know it, and are too tired to say.",
        },
      ],
    },
    "they-turn": {
      soft: 0.8,
    },
  },
  "ch7.answer": {
    "same-moment": {
      silent:
        "The two ring together, and the storm stops for it. No rain comes back.",
    },
    "heard-you": {
      soft: 0.5,
    },
    "good-here": {
      soft: 0.6,
    },
  },
  "ch7.lastNote": {
    "the-hunt": { plain: "They set out to put out the smallest of them all." },
    "listen-now": {
      hush: [
        {
          at: 1400,
          why: "They are about to show what answered.",
        },
      ],
    },
    note: {
      hush: [
        {
          at: 2500,
          why: "After the last note there should be nothing, and everybody is listening.",
        },
      ],
    },
    "the-wrong-note": {
      hush: [
        {
          at: 0,
          until: 1500,
          why: "Nobody has breathed yet.",
        },
      ],
    },
    "told-you/1": {
      silent: "“…You.”, and nothing else: the one word it was all for.",
    },
    remember: {
      silent: "A memory: only its words are heard.",
    },
    "so-where": {
      soft: 0.8,
    },
    "promise/1": {
      soft: 0.4,
    },
    "the-owl/1": {
      hush: [
        {
          at: 0,
          why: "Mystowl sees everything, and does not say yes.",
        },
      ],
    },
  },
} satisfies Record<string, ComicSheet>;
