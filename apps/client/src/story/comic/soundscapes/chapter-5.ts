/**
 * Chapter 5's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_5_SHEETS = {
  "ch5.opening": {
    previously: {
      silent: "A memory: only its words are heard.",
    },
    "ask-the-light": {
      soft: 0.8,
    },
  },
  "ch5.dojo": {
    "night-light": {
      soft: 0.6,
    },
  },
  "ch5.pond": {
    lonely: {
      soft: 0.6,
    },
  },
  "ch5.mirrors": {
    hush: {
      soft: 0.7,
    },
    "being-kind": {
      hush: [
        {
          at: 4400,
          why: "Everybody saw, and nobody said a word.",
        },
      ],
    },
  },
  "ch5.shade": {
    "a-smudge": {
      soft: 0.6,
    },
  },
  "ch5.window": {
    obviously: {
      soft: 0.4,
    },
  },
  "ch5.atrium": {
    "see-what": {
      hush: [
        {
          at: 2500,
          until: 3900,
          why: "“…Nothing.” It is asked, and does not say.",
        },
      ],
    },
  },
  "ch5.gray": {
    "no-refunds": { plain: "It stayed. That is all it came to say." },
    "something-sang": { plain: "What it tells frightened it." },
    "dont-look": {
      silent:
        "The light goes down for the first time in weeks, and it asks nobody to look.",
    },
    "if-anyone-saw": {
      silent: "It tells what it has hidden. Nobody moves.",
    },
    "turned-it-up": {
      soft: 0.5,
    },
    "favorite-rock": {
      soft: 0.6,
    },
    "still-here": {
      hush: [
        {
          at: 0,
          until: 4000,
          why: "It waits for them to leave.",
        },
      ],
    },
  },
  "ch5.dusk": {
    "we-saw": {
      soft: 0.6,
    },
    "ive-got-you": {
      place: "promenade-night",
      soft: 0.8,
    },
    "thank-you": {
      soft: 0.5,
    },
  },
  "ch5.night": {
    "all-by-itself": {
      soft: 0.7,
    },
    "your-face": {
      hush: [
        {
          at: 2700,
          until: 4400,
          why: "It has your face. Then it is gone.",
        },
      ],
    },
    listening: {
      plain: "Something out there listened, and nobody knows to what.",
      hush: [
        {
          at: 5900,
          why: "“To what?” So everybody listens.",
        },
      ],
    },
  },
} satisfies Record<string, ComicSheet>;
