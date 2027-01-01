/**
 * Chapter 6, acted (sheet.ts says how to read one). Pyranda is frightened and
 * does it anyway, and stands a little taller from comic to comic; Cindrake
 * struts, and is kind under it; Lumoth is glad of any light. Lumiwick, Puff,
 * Ladle, Maple and the village have faces only.
 */
import type { ActingSheet } from "./sheet";

export const CHAPTER_6_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch6.opening": {
    "soup-kitchen": {
      cindrake: [["b0+350", "proud"]],
      you: [["b1+300", "laugh", { mood: "gentle" }]],
    },
    "keeper-person": { you: [["b0+500", "start", { mood: "surprised" }]] },
    "our-keeper": {
      cindrake: [["b0+300", "hips"]],
      you: [["b0+300", "listen"]],
    },
    "no-fire": {
      cindrake: [["b1+850", "hips", { mood: "keen", front: true }]],
      you: [
        ["b0+200", "worry"],
        ["b1+500", "laugh", { mood: "gentle" }],
      ],
    },
    "waxed-shut": {
      cindrake: [
        ["b0+200", "listen", { until: 2850 }],
        ["b1+550", "hips", { mood: "determined", until: 4950 }],
        ["b2", "offer", { mood: "happy" }],
      ],
      you: [
        ["b0+200", "listen"],
        ["b2+600", "nod", { mood: "gentle" }],
      ],
    },
    woodpile: {
      cindrake: [["b0", "point", { mood: "happy" }]],
      pyranda: [["b1+350", "shy", { front: true }]],
      you: [["b1+300", "laugh", { mood: "gentle" }]],
    },
    "it-loves-that": {
      cindrake: [["b0", "explain", { mood: "happy" }]],
      pyranda: [
        ["b0+600", "start", { mood: "worried", until: 2400 }],
        ["b1", "shy"],
      ],
      you: [["b1+700", "nod", { mood: "gentle" }]],
    },
  },
  "ch6.canyon": {
    brave: {
      pyranda: [["b0+100", "cheer"]],
      you: [["b0+700", "laugh", { mood: "gentle" }]],
    },
    "very-brave": {
      pyranda: {
        still: "Its paws are up and it keeps them there, so pleased.",
      },
    },
    twelve: { pyranda: [["b0", "shy"]] },
    "ember-rain": {
      cindrake: [["b0+100", "point", { mood: "determined" }]],
      pyranda: [["b0+600", "worry"]],
      you: [["b0+300", "listen"]],
    },
    "two-echoes": {
      cindrake: [
        ["b0", "point", { mood: "normal", until: 2350 }],
        ["b1", "hips", { mood: "keen" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+600", "nod", { mood: "determined" }],
      ],
      "pyranda/1": [["b0+500", "worry"]],
    },
  },
  "ch6.wall": {
    "nice-dodging": {
      cindrake: [["b0+700", "sulk", { mood: "determined" }]],
      pyranda: [["b0+300", "worry"]],
      you: [["b0+300", "listen"]],
    },
    "say-that": {
      cindrake: [["b0", "point", { mood: "determined", instead: true }]],
      pyranda: [["b0+400", "start", { mood: "worried" }]],
    },
    "past-us": {
      cindrake: [["b0", "sulk", { mood: "normal" }]],
      pyranda: [["b1", "think", { mood: "listening" }]],
      you: [["b1+400", "listen"]],
    },
    "still-warm": {
      cindrake: [
        ["b0", "shrug", { mood: "worried", front: true, until: "b1-200" }],
        ["b1+300", "listen", { mood: "gentle" }],
      ],
      pyranda: [["b1", "proud", { mood: "happy" }]],
    },
    "so-i-came": {
      lumoth: [
        ["b0", "cheer", { mood: "happy", until: 3100 }],
        ["b1", "think", { mood: "gentle" }],
      ],
      pyranda: [["b0+700", "listen"]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "one-spot": {
      lumoth: [
        ["b0", "explain", { mood: "normal", until: 2300 }],
        ["b1", "shrug", { mood: "worried" }],
      ],
      pyranda: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "it-knows": {
      cindrake: [["b0+200", "point", { mood: "determined" }]],
      pyranda: [["b1", "think", { mood: "worried" }]],
      lumoth: [["b0+500", "listen"]],
    },
    // The ember lies in both its paws.
    "five-embers": {
      cindrake: [["b0", "hips", { mood: "determined" }]],
      pyranda: [["b1", "nod", { mood: "determined" }]],
      you: [["b0+300", "listen"]],
    },
    "walk-with-me": {
      pyranda: [["b0", "think", { mood: "worried" }]],
      you: [["b0+900", "nod", { mood: "gentle" }]],
    },
  },
  "ch6.wishes": {
    "granny-maple": {
      you: [
        ["b0+200", "listen"],
        ["b1+900", "nod", { mood: "gentle" }],
      ],
    },
    "gently-now": { you: [["b0+300", "listen"]] },
  },
  "ch6.wishesSafe": {
    "all-safe": {
      you: [
        ["b0+300", "shy", { mood: "gentle", until: 2300 }],
        ["b1+300", "listen"],
      ],
    },
    "whose-it-is": { you: [["b0+800", "think", { mood: "listening" }]] },
  },
  "ch6.square": {
    "first-hearth": {
      cindrake: [["b0", "offer", { mood: "happy" }]],
      pyranda: [["b1", "shy", { mood: "gentle", front: true }]],
      you: [["b0+300", "laugh", { mood: "gentle" }]],
    },
    "first-bowl": { pyranda: [["b0+500", "shy", { mood: "happy" }]] },
    "wax-melts": {
      cindrake: [["b0+600", "cheer"]],
      pyranda: [[2230, "worry"]],
      you: [["b0+300", "cheer"]],
    },
    "with-me": {
      pyranda: [
        ["b0", "worry", { until: 3200 }],
        [3600, "proud", { mood: "happy" }],
      ],
      cindrake: [["b1", "offer", { mood: "gentle" }]],
      you: [["b1+600", "nod", { mood: "gentle" }]],
    },
  },
  "ch6.grove": {
    "one-a-day": {
      pyranda: [
        ["b0", "proud", { mood: "happy", until: 2400 }],
        ["b1", "think", { mood: "normal" }],
      ],
    },
    "forty-six": {
      pyranda: [
        ["b0", "think", { mood: "focus", until: 1650 }],
        ["b1", "start", { mood: "worried" }],
      ],
    },
    "playing-catch": {
      pyranda: [["b1", "shy", { mood: "hurt", front: true }]],
    },
  },
  "ch6.fortySeven": {
    "the-last-one": { pyranda: [["b0", "think", { mood: "gentle" }]] },
    "you-just-did": { pyranda: [["b0", "offer", { mood: "gentle" }]] },
  },
  "ch6.oldRing": {
    "festival-fire": {
      pyranda: [
        ["b0", "point", { mood: "happy", until: 2300 }],
        ["b1", "think", { mood: "gentle", front: true }],
      ],
      cindrake: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "held-the-string": {
      pyranda: [["b0+900", "think", { mood: "gentle" }]],
      cindrake: [["b0+600", "laugh"]],
      you: [["b0+300", "listen"]],
    },
    "this-year": {
      cindrake: [["b0", "sulk"]],
      pyranda: [["b0+400", "sulk"]],
    },
    "one-warm-spot": {
      pyranda: [["b0", "point", { mood: "normal" }]],
      cindrake: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "only-fits-one": {
      cindrake: [["b0+1450", "explain", { mood: "normal" }]],
      pyranda: [["b0+700", "worry"]],
      you: [["b0+900", "hips"]],
    },
    "not-it": {
      pyranda: [["b0", "shy"]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
  },
  "ch6.ring": {
    nine: {
      pyranda: [
        ["b0", "worry", { until: 2250 }],
        ["b1", "explain", { mood: "worried", front: true }],
      ],
      cindrake: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "did-nine": {
      cindrake: [["b0", "offer", { mood: "gentle" }]],
      pyranda: [["b1", "think", { mood: "listening" }]],
      you: [["b1+500", "nod", { mood: "gentle" }]],
    },
    "nine-more": {
      cindrake: [["b0", "nod", { mood: "gentle" }]],
      pyranda: [["b0+1500", "cheer"]],
    },
    "on-the-stair": {
      cindrake: [["b0", "think", { mood: "normal" }]],
      pyranda: [["b1", "point", { mood: "normal" }]],
    },
    "got-the-dive": {
      pyranda: [["b0", "explain", { mood: "worried", front: true }]],
      cindrake: [["b0+500", "start", { mood: "surprised" }]],
    },
    "you-take-this": {
      cindrake: [["b0", "offer", { mood: "happy" }]],
      you: [["b0+700", "hips"]],
    },
  },
  "ch6.steps": {
    "proper-tussle": {
      cindrake: [
        ["b0", "nod", { until: 1900 }],
        ["b1", "proud", { mood: "happy" }],
      ],
      you: [["b1+400", "laugh", { mood: "gentle" }]],
      pyranda: [["b1+600", "laugh", { mood: "gentle" }]],
    },
    "that-laugh": {
      cindrake: [
        ["b0", "sulk", { mood: "determined", until: 2150 }],
        ["b1+300", "listen"],
      ],
      pyranda: [
        ["b1", "think", { mood: "listening", until: 3850 }],
        ["b2", "sulk"],
      ],
      you: [["b1+300", "listen"]],
    },
    "so-we-ask": {
      cindrake: [["b0", "shrug", { mood: "normal" }]],
      pyranda: [["b1", "offer", { mood: "gentle" }]],
    },
    "ask-first": {
      cindrake: [
        ["b0", "sulk", { mood: "normal", until: 1850 }],
        [2000, "hips", { mood: "happy", front: true }],
      ],
      pyranda: [["b0+900", "laugh"]],
    },
  },
  "ch6.terrace": {
    "all-the-way-up": {
      cindrake: [["b0+300", "listen", { mood: "determined" }]],
      pyranda: [["b0", "worry"]],
      you: [["b0+300", "start"]],
    },
    "where-it-hides": {
      cindrake: [["b0+300", "start", { mood: "determined" }]],
      pyranda: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "make-you": {
      cindrake: [["b0-50", "point", { mood: "determined", instead: true }]],
      pyranda: [["b0+300", "worry"]],
    },
    "hide-in-the-sky": {
      pyranda: [["b0+50", "explain", { mood: "gentle" }]],
    },
    "your-flame": {
      pyranda: [
        ["b0", "offer", { mood: "worried", until: 2700 }],
        ["b1+300", "listen"],
      ],
    },
    "somewhere-warm": {
      pyranda: [["b0", "offer", { mood: "gentle" }]],
      cindrake: [["b0+400", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "three-braziers": {
      cindrake: [
        ["b0", "explain", { mood: "normal", until: 2300 }],
        ["b1+1000", "cheer", { mood: "keen" }],
      ],
      pyranda: [["b1+900", "worry"]],
      you: [
        ["b0+300", "listen"],
        ["b1+700", "nod", { mood: "determined" }],
      ],
    },
    "i-can-do-nine": {
      pyranda: [
        ["b0", "worry", { until: 2500 }],
        ["b1", "hips", { mood: "determined", front: true }],
      ],
    },
  },
  "ch6.landing": {
    "t-twelve": {
      pyranda: [["b0", "worry", { mood: "hurt" }]],
      cindrake: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "open-your-eyes": {
      cindrake: [["b0", "offer", { mood: "gentle" }]],
      pyranda: [[2530, "start", { mood: "surprised" }]],
    },
    "nobody-move": {
      cindrake: [
        ["b0", "think", { mood: "focus", until: 2400 }],
        [2500, "listen", { mood: "normal" }],
      ],
      pyranda: [["b0+500", "start", { mood: "worried" }]],
      you: [["b0+600", "worry"]],
    },
    "its-shaking": {
      cindrake: [
        ["b0", "worry", { until: 2450 }],
        ["b1", "offer", { mood: "gentle" }],
      ],
      you: [["b0+300", "worry"]],
    },
    "comes-down": {
      pyranda: [["open", "offer", { mood: "gentle" }]],
      cindrake: [[900, "listen"]],
      you: [[1200, "listen"]],
    },
    no: { pyranda: [["b0", "nod", { mood: "gentle" }]] },
    "up-again": {
      pyranda: [["b0", "offer", { mood: "gentle" }]],
    },
    "warm-here-now": {
      pyranda: [["b0", "nod", { mood: "gentle" }]],
    },
    "the-string": {
      cindrake: [["b0", "shrug", { mood: "normal" }]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "a-job-too": {
      cindrake: [
        ["b0", "proud", { mood: "normal", front: true, until: "b1-100" }],
      ],
      you: [["b0+700", "nod", { mood: "gentle" }]],
    },
    "not-telling": {
      cindrake: [["b0", "explain", { mood: "normal" }]],
      you: [["b1+300", "listen"]],
    },
    "more-string": {
      cindrake: [
        ["b0+850", "hips", { mood: "determined", until: 2250 }],
        ["b1+200", "shrug", { mood: "normal", front: true }],
      ],
      you: [["b1+500", "laugh", { mood: "gentle" }]],
    },
  },
  "ch6.festival": {
    "youre-late": { cindrake: [["b0+300", "laugh"]] },
    // The chestnut is under its arm.
    "forty-eight": {
      pyranda: [
        ["b0+500", "start", { mood: "surprised", until: 2400 }],
        ["b1", "nod", { mood: "focus", until: 4300 }],
        ["b2+800", "laugh"],
      ],
    },
    "oldest-wish": {
      pyranda: [["b0+350", "point", { mood: "happy" }]],
      cindrake: [["b0+300", "listen"]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "done-with-it": {
      cindrake: [["b0", "offer", { mood: "gentle" }]],
      pyranda: [["b1", "proud", { mood: "gentle" }]],
      you: [["b1+700", "nod", { mood: "gentle" }]],
    },
  },
  "ch6.promise": {
    "dont-let-them": { pyranda: [["b0+200", "listen"]] },
    "what-is-it": { pyranda: [["b0", "worry"]] },
    "go-be-brave": {
      cindrake: [["b0+850", "point", { mood: "determined" }]],
      pyranda: [
        ["b1", "worry", { until: 4400 }],
        [5400, "proud", { mood: "happy" }],
      ],
    },
  },
};
