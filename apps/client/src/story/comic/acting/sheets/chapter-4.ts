/**
 * Chapter 4, acted (sheet.ts says how to read one). Astrabun is all bounce
 * with something under it; Mystowl has seen it all and is glad to be wrong;
 * Auralynx meditates, and its closed eyes and quiet paws are its acting. Who
 * stands in the scenery (`layer`) holds one pose: theirs starts as it opens.
 * Snoozaku and the town have faces only.
 */
import type { ActingSheet } from "./sheet";

const MEDITATES = { still: "It meditates, and talks with its eyes shut." };

export const CHAPTER_4_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch4.opening": {
    deck: {
      astrabun: { still: "On its head, on you: it says it upside down." },
    },
    "thats-skye": {
      astrabun: { still: "Its paw is on Skye already." },
      you: [["open", "listen"]],
    },
    "not-asleep": {
      auralynx: MEDITATES,
      you: [["open", "listen"]],
      astrabun: [["open", "listen"]],
    },
    "it-yawned": {
      auralynx: MEDITATES,
      you: [["open", "listen"]],
      astrabun: [["open", "worry"]],
    },
    "go-up": {
      auralynx: MEDITATES,
      you: [["open", "listen"]],
      astrabun: [["open", "listen"]],
    },
    "last-word": {
      auralynx: MEDITATES,
      you: [["open", "think", { mood: "listening" }]],
      astrabun: [["open", "listen"]],
    },
    "know-the-way": {
      astrabun: [
        ["b0+600", "proud", { until: 2300 }],
        [2450, "shrug", { mood: "normal", front: true }],
      ],
      you: [["b0+300", "listen"]],
    },
    "catch-me": {
      astrabun: [
        ["b0", "hips", { mood: "happy", front: true, until: 3000 }],
        ["b1", "cheer"],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+600", "laugh", { mood: "gentle" }],
      ],
    },
  },
  "ch4.roof": {
    "it-leaked": {
      astrabun: [["open", "shy", { mood: "gentle" }]],
      you: [["open", "listen"]],
      mystowl: [["b1", "explain", { mood: "normal", until: 4250 }]],
    },
    "on-the-bridge": {
      mystowl: [["open", "explain", { mood: "normal" }]],
      you: [["open", "listen"]],
      astrabun: [["open", "listen"]],
    },
  },
  "ch4.field": {
    "zest-won": {
      astrabun: [["open", "point", { mood: "happy" }]],
      you: [["open", "laugh"]],
    },
    "lost-count": {
      you: [["open", "listen"]],
      astrabun: [["open", "think"]],
    },
    "in-we-go": {
      astrabun: [["open", "point", { mood: "happy" }]],
      you: [["open", "listen"]],
    },
  },
  "ch4.captain": {
    "small-again": {
      astrabun: [
        ["b0+700", "shrug", { mood: "happy", front: true, until: 2900 }],
        ["b1", "offer"],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+300", "nod"],
      ],
    },
    "on-you-in-three": {
      astrabun: [["b0+200", "start"]],
      you: [["b0+500", "start", { mood: "worried" }]],
    },
    "keep-moving": {
      astrabun: [
        ["b0", "think", { mood: "listening", until: 3000 }],
        ["b1", "point", { mood: "worried" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+1800", "nod", { mood: "determined" }],
      ],
    },
  },
  "ch4.edge": {
    "dont-look-down": {
      you: [["open", "worry"]],
      astrabun: [["open", "listen"]],
    },
    "bring-them-back": {
      you: [["open", "listen"]],
      astrabun: [["open", "worry", { gaze: "down" }]],
    },
  },
  "ch4.back-again": {
    "all-five": {
      you: [["open", "laugh", { mood: "gentle" }]],
      astrabun: [["open", "proud", { mood: "happy" }]],
    },
  },
  "ch4.dome": {
    "nebula-slept": { you: [[1400, "laugh", { mood: "gentle" }]] },
    // It has seen its home out there, and says nothing of it.
    "nice-view": {
      astrabun: [["b0-500", "think", { mood: "listening", gaze: "up" }]],
      you: [["b0+300", "listen"]],
    },
    anyway: {
      astrabun: [["b0", "cheer", { mood: "happy" }]],
      you: [["b0+500", "think"]],
    },
    "prove-me-wrong": {
      mystowl: [
        ["b0", "shy", { front: true, until: 2200 }],
        ["b1", "proud", { mood: "gentle" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+1000", "nod", { mood: "determined" }],
      ],
    },
  },
  "ch4.bridge": {
    "didnt-see": {
      mystowl: [[1500, "laugh", { mood: "happy" }]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    zzz: {
      mystowl: { still: "It plays asleep: that is the whole joke." },
      you: [["b0+700", "think"]],
    },
    "do-it-wrong": {
      mystowl: [["b0", "think", { mood: "normal" }]],
      you: [["b0+300", "listen"]],
    },
    "go-and-ask": {
      mystowl: [["b0", "nod", { mood: "gentle" }]],
      you: [["b0+300", "listen"]],
      astrabun: [[700, "think", { mood: "sad" }]],
    },
    home: {
      astrabun: [["b0", "point", { mood: "sad" }]],
      you: [["b0+500", "listen"]],
    },
    "sit-still": {
      astrabun: [["b0", "sulk", { front: true }]],
      you: [["b0+700", "sulk"]],
    },
    "to-make-mochi": {
      astrabun: [
        ["b0", "think", { mood: "normal", until: 2200 }],
        ["b1", "shrug", { mood: "gentle" }],
      ],
      you: [
        ["open", "listen"],
        ["b1+800", "nod", { mood: "gentle" }],
      ],
      mystowl: [["b1", "nod", { mood: "gentle" }]],
    },
    "guard-my-mortar": {
      astrabun: [["b0", "offer", { mood: "gentle", until: 2500 }]],
      you: [["b0+1500", "nod", { mood: "determined" }]],
    },
    "they-smelled-it": {
      mystowl: [["b0", "worry", { mood: "worried" }]],
      astrabun: [[1630, "start", { mood: "worried" }]],
      you: [["b0", "start", { mood: "determined" }]],
    },
  },
  "ch4.nest": {
    done: {
      astrabun: [["b0+800", "proud", { mood: "happy" }]],
      you: [["b0+800", "laugh"]],
    },
    "the-dreamer": {
      astrabun: [["open", "listen"]],
      you: [
        ["b0", "listen"],
        ["b1+300", "start"],
      ],
      mystowl: { still: "Close, and from behind: it waves you on." },
    },
    "just-keep-going": {
      mystowl: [
        ["b0", "shrug", { mood: "gentle", front: true, until: 2300 }],
        ["b1", "nod", { mood: "happy" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+900", "nod", { mood: "determined" }],
      ],
      astrabun: [["b0+900", "shrug", { mood: "happy" }]],
    },
  },
  "ch4.morning": {
    "first-light": {
      you: [[500, "cheer"]],
      astrabun: [[800, "cheer"]],
      mystowl: [["b0+300", "nod"]],
    },
    "got-out": {
      you: [["b0", "listen", { mood: "gentle" }]],
      astrabun: [["b0+300", "listen", { mood: "gentle" }]],
      mystowl: [["b0+900", "nod"]],
    },
    // Both its paws are on the mochi, held out: the face is the gift.
    "try-this": {
      astrabun: [
        ["b0", "nod", { mood: "gentle", until: 1900 }],
        ["b1", "sulk", { mood: "ashamed" }],
      ],
    },
    "cant-shake": {
      astrabun: [["b0", "worry"]],
      you: [["b0+200", "listen"]],
      mystowl: [["b0+300", "think"]],
    },
    "it-hid": {
      you: [["b0+300", "worry"]],
      astrabun: [["open", "worry"]],
      mystowl: [["b0+300", "think"]],
    },
    "smelled-mochi": {
      wombolder: [["b0+550", "proud", { mood: "happy", front: true }]],
      tidefin: [["open", "listen"]],
    },
    "in-shifts": {
      tidefin: [["open", "shrug", { mood: "normal" }]],
      wombolder: [["b1+450", "explain", { mood: "happy", front: true }]],
    },
    "the-note": {
      tidefin: [[1300, "cheer"]],
      wombolder: [[1500, "laugh"]],
      you: [[1400, "cheer"]],
      astrabun: [[1700, "cheer"]],
      mystowl: [[1800, "nod"]],
    },
    // Nobody there to scare: it looks, and is quietly pleased with its boo.
    "finished-boo": { duskveil: [[2130, "shrug", { mood: "normal" }]] },
  },
  // Everybody holds a warm mochi: they talk with their heads and faces.
  "ch4.evening": {
    "not-the-mountain": {
      wombolder: [["b0", "nod", { mood: "normal" }]],
      tidefin: [["b0+200", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "not-the-sea": {
      tidefin: [["b0", "nod", { mood: "normal" }]],
      wombolder: [["b0+300", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "hides-better": {
      mystowl: [["b0", "think", { mood: "normal" }]],
      you: [["b0+300", "listen"]],
      tidefin: [["b0+400", "listen"]],
    },
    "in-my-mouth": {
      you: [["b0+400", "worry"]],
      tidefin: [["b0+600", "worry"]],
      astrabun: [["b0+500", "worry"]],
      auralynx: [["b0+300", "listen"]],
    },
    "not-a-keeper": {
      wombolder: [["b0", "nod", { mood: "determined" }]],
      tidefin: [["b0+400", "think"]],
      you: [["b0+300", "listen"]],
    },
    "hear-nothing": {
      tidefin: [["b0", "worry"]],
      auralynx: [["b1", "sulk"]],
      you: [["b1+700", "worry"]],
      wombolder: [["b1+500", "worry"]],
    },
    "nothing-at-all": {
      wombolder: [["b0", "sulk"]],
      you: [["open", "worry"]],
      tidefin: [["open", "worry"]],
      astrabun: [["open", "sulk"]],
      auralynx: [["open", "sulk"]],
    },
    "we-find-it": {
      wombolder: [["b0", "nod", { mood: "determined" }]],
      tidefin: [["b1-130", "nod", { mood: "determined" }]],
      you: [["b1+700", "nod", { mood: "determined" }]],
    },
    "every-song": {
      auralynx: [["b0", "think", { mood: "normal" }]],
      you: [["b0+400", "listen"]],
      astrabun: [["b0+300", "listen"]],
    },
    "the-wrong-note": {
      astrabun: [["b0", "worry"]],
      you: [["b0+500", "worry"]],
      auralynx: [["b0+700", "nod"]],
    },
    "are-you-in": {
      tidefin: [["b0", "nod", { mood: "happy" }]],
      mystowl: [
        ["b0+300", "think", { mood: "listening", until: 2700 }],
        ["b1-470", "nod", { mood: "gentle" }],
      ],
    },
    "nobodys-slept": {
      wombolder: [
        ["b0", "shrug", { mood: "normal", until: 1700 }],
        ["b1+500", "listen"],
      ],
      auralynx: [["b1", "nod", { mood: "gentle" }]],
    },
    "midnight-sun": {
      wombolder: [["b0", "think", { mood: "surprised" }]],
      auralynx: [["b0+900", "laugh", { mood: "gentle" }]],
    },
  },
};
