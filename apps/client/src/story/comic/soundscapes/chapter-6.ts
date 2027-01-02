/**
 * Chapter 6's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_6_SHEETS = {
  "ch6.opening": {
    previously: {
      silent: "A memory: only its words are heard.",
    },
  },
  "ch6.wall": {
    "still-warm": { plain: "The one ember that stayed is a small wonder." },
    "so-i-came": { plain: "Somebody was up there alone in the dark." },
    "one-spot": { plain: "It didn't laugh all night." },
    "past-us": {
      soft: 0.6,
    },
    company: {
      soft: 0.8,
    },
  },
  "ch6.wishesSafe": {
    "whose-it-is": {
      soft: 0.6,
    },
  },
  "ch6.square": {
    "with-me": { plain: "It is asked to go first, and can hardly believe it." },
    "first-hearth": {
      hush: [
        {
          at: 0,
          until: 300,
          why: "Nine cold hearths, and one ember going in.",
        },
      ],
    },
  },
  "ch6.grove": {
    "one-a-day": { plain: "What it counts when it is afraid." },
    "forty-six": {
      hush: [
        {
          at: 2100,
          until: 3100,
          why: "One is missing.",
        },
      ],
    },
  },
  "ch6.oldRing": {
    "festival-fire": { plain: "It tells of when Lumiwick still came down." },
    "one-warm-spot": { plain: "The last warmth of a cold hearth." },
    "held-the-string": {
      soft: 0.6,
    },
    "this-year": {
      soft: 0.6,
    },
  },
  "ch6.steps": {
    "that-laugh": {
      hush: [
        {
          at: 4000,
          why: "“So nobody asks.”",
        },
      ],
    },
    "so-we-ask": {
      soft: 0.4,
    },
  },
  "ch6.terrace": {
    "where-it-hides": { plain: "Lumiwick says no, and means it." },
    "make-you": {
      soft: 0.7,
    },
    "your-flame": {
      hush: [
        {
          at: 1900,
          until: 5200,
          why: "Somebody asked whether it is okay. It has to think.",
        },
      ],
    },
  },
  "ch6.landing": {
    "open-your-eyes": { plain: "It opens its eyes on what it did." },
    "nobody-move": {
      soft: 0.6,
    },
    "its-shaking": {
      hush: [
        {
          at: 2600,
          why: "“Nobody even sneeze.”",
        },
      ],
    },
    "comes-down": {
      silent:
        "It comes down, and everybody holds their breath: only the fires are heard.",
    },
    "didnt-go-out": {
      silent: "It waits to go out, and doesn't.",
    },
    no: {
      silent: "One word, after all that waiting.",
    },
    "warm-here-now": {
      soft: 0.7,
    },
    "only-for-you": {
      soft: 0.5,
    },
    "where-you-started": {
      silent:
        "A whisper for one person: nobody else hears it, and nothing covers it.",
    },
  },
  "ch6.festival": {
    "oldest-wish": { plain: "A wish it was too scared to send." },
    "youre-late": {
      hush: [
        {
          at: 1600,
          why: "The whole village waits for the answer.",
        },
      ],
    },
    "it-is-now": {
      hush: [
        {
          at: 0,
          until: 900,
          why: "The whole village waits for the answer.",
        },
      ],
    },
  },
  "ch6.promise": {
    "go-be-brave": { plain: "They let the little one go." },
    "dont-let-them": {
      hush: [
        {
          at: 2800,
          why: "It whispers. The festival goes away.",
        },
      ],
    },
    "what-is-it": {
      silent: "Asked, and never answered.",
    },
  },
} satisfies Record<string, ComicSheet>;
