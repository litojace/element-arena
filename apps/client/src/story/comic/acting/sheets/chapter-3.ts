/**
 * Chapter 3, acted (sheet.ts says how to read one). Duskveil wants so much to
 * be scary and is only dear; Shadopus says little and enjoys it; Mystowl
 * knows, and hardly stirs. None of the three has an arm to bend: they act with
 * body and head. Inkpurr, its copies and the village have faces only.
 */
import type { ActingSheet } from "./sheet";

export const CHAPTER_3_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch3.opening": {
    gardens: {
      tidefin: [
        ["b0", "hips", { mood: "normal", until: 5000 }],
        ["b1+100", "proud", { front: true }],
      ],
    },
    boo: {
      duskveil: [["b0", "offer", { mood: "happy" }]],
      you: [
        [1400, "start", { until: 2300 }],
        ["b0+300", "laugh", { mood: "gentle" }],
      ],
    },
    "after-terrifying": {
      duskveil: [
        ["b0", "start", { mood: "happy", until: 1100 }],
        ["b1", "proud", { mood: "focus" }],
      ],
    },
    "after-aww": {
      duskveil: [
        ["b0", "sulk", { mood: "hurt", until: 1500 }],
        ["b1", "proud", { mood: "focus" }],
      ],
    },
  },
  "ch3.row": {
    okay: {
      duskveil: [["b0+150", "nod", { mood: "happy" }]],
      you: [["b0+300", "laugh", { mood: "gentle" }]],
    },
    "just-one-cat": {
      duskveil: [["b1", "explain", { mood: "focus", front: true }]],
      you: [["b0+200", "listen"]],
    },
    "wrong-door": {
      duskveil: [["b0", "explain", { mood: "happy" }]],
      you: [["b2+200", "think", { mood: "listening" }]],
      shadopus: [
        ["b2", "proud", { until: 5700 }],
        ["b3", "shrug"],
      ],
    },
    "swapped-faces": {
      shadopus: [
        ["b0+100", "proud", { mood: "happy", until: 2000 }],
        ["b1", "explain"],
      ],
      "you/1": [
        ["b0+200", "listen"],
        [3220, "start"],
      ],
    },
    "win-them-back": {
      shadopus: [["b0", "explain", { mood: "focus" }]],
      you: [["b0+1100", "nod", { mood: "determined" }]],
    },
  },
  "ch3.gardener": {
    "one-in-the-maze": {
      duskveil: [
        ["b0", "proud", { mood: "happy", front: true, until: 1600 }],
        ["b1", "offer"],
      ],
      you: [["b1+200", "listen"]],
    },
    "stay-in-my-light": {
      duskveil: [["b0", "proud", { mood: "normal" }]],
      shadopus: [["b1+150", "think"]],
      you: [["b0+300", "listen"]],
    },
    "under-a-cat": {
      shadopus: [["b0", "explain"]],
      you: [["b0+300", "listen"]],
      duskveil: [["b0+300", "listen"]],
    },
    "its-favorite": { you: [["open", "listen"]] },
  },
  "ch3.maze": {
    smudging: {
      shadopus: [
        ["b0", "explain", { mood: "focus", until: 1900 }],
        ["b1", "worry", { mood: "worried", front: true }],
      ],
    },
    "up-on-the-roofs": {
      shadopus: [
        ["b0", "explain", { mood: "focus", front: true, until: 2500 }],
        ["b1+200", "proud", { mood: "happy" }],
      ],
      you: [
        ["open", "listen"],
        ["b1+1100", "nod"],
      ],
      duskveil: [["b0+200", "listen"]],
    },
    "echoes-on-the-roof": {
      shadopus: [["b0", "explain", { mood: "focus" }]],
      you: [
        ["b0+100", "listen"],
        ["b0+1900", "nod"],
      ],
    },
  },
  "ch3.wick": {
    lamplighter: {
      you: [
        ["b0", "listen"],
        ["b1+500", "laugh", { mood: "gentle" }],
      ],
    },
    "lit-window": {
      you: [
        ["b0+100", "listen"],
        ["b1+1500", "nod"],
      ],
    },
  },
  "ch3.wick-lit": {
    catches: { you: [["b0", "laugh", { mood: "gentle" }]] },
  },
  "ch3.teahouse": {
    "no-luck": {
      shadopus: [
        ["b0", "shrug", { mood: "normal", until: 2150 }],
        ["b1+700", "think", { front: true }],
      ],
      you: [["b1+300", "listen"]],
    },
    // It has been one of the lost ones.
    "lost-ones": {
      duskveil: [
        ["b0+200", "listen"],
        ["b2", "nod", { mood: "gentle" }],
      ],
    },
    spoilers: {
      duskveil: [["b0", "explain", { mood: "normal" }]],
      mystowl: [["b1", "nod"]],
    },
    hush: {
      "duskveil/1": [["b0", "start", { mood: "surprised" }]],
      mystowl: [["b1", "proud", { mood: "normal" }]],
    },
    quietly: {
      mystowl: [
        ["b0", "explain", { mood: "focus", until: 2500 }],
        ["b1+1300", "nod"],
      ],
      "duskveil/1": [["b0+200", "listen"]],
    },
  },
  "ch3.hint": {
    "bring-a-light": {
      mystowl: [["b0+200", "explain"]],
      duskveil: [
        ["b0+200", "listen"],
        [3600, "nod"],
      ],
    },
  },
  "ch3.workshop": {
    "left-behind": {
      shadopus: [["b0", "think", { mood: "normal" }]],
      "you/1": [["b0+200", "start", { mood: "surprised" }]],
    },
    "a-tussle": {
      shadopus: [["b0", "shrug", { mood: "happy" }]],
      "you/1": [["b0+300", "worry"]],
    },
  },
  "ch3.back-on": {
    "a-little-crooked/1": {
      shadopus: [["b0", "laugh", { mood: "happy" }]],
      you: [["b0+600", "think"]],
    },
  },
  "ch3.roof": {
    properly: {
      duskveil: [["b0", "offer", { mood: "worried" }]],
      you: [["b0", "listen"]],
    },
    "after-aaah": { duskveil: [["b0+600", "shy", { mood: "gentle" }]] },
    "after-aah": {
      duskveil: [
        ["b0", "sulk", { mood: "hurt", until: 1400 }],
        [1500, "laugh"],
      ],
    },
    "lost-once": {
      duskveil: [
        ["b0", "nod", { mood: "happy" }],
        ["b1", "think", { mood: "normal" }],
      ],
      you: [
        ["b0+200", "listen", { mood: "gentle" }],
        [2830, "listen"],
      ],
    },
    "the-lost-one": {
      duskveil: [
        ["b0", "think", { mood: "normal", until: 1900 }],
        ["b1", "sulk"],
      ],
      you: [["b0+200", "listen"]],
    },
    "after-found": { duskveil: [["b0", "start", { mood: "gentle" }]] },
    "after-scary": {
      duskveil: [
        ["b0", "start", { mood: "hurt", until: 1400 }],
        [1500, "proud", { mood: "happy" }],
      ],
    },
  },
  "ch3.gate": {
    "where-it-began": {
      shadopus: [
        ["b0+900", "explain", { mood: "focus", front: true, until: 2700 }],
      ],
      duskveil: [["b1", "proud", { mood: "focus" }]],
      you: [["b0+200", "listen"]],
    },
    "it-is-scary": {
      "duskveil/1": [["b0", "worry"]],
      you: [[800, "start", { mood: "worried" }]],
      shadopus: [["b0+300", "listen"]],
    },
    "it-grew-hands": {
      shadopus: [
        ["b0", "explain", { mood: "worried", until: 3400 }],
        ["b1", "think", { mood: "normal", front: true }],
      ],
      "duskveil/1": [["b0", "worry"]],
      you: [["b0+200", "listen"]],
    },
    "ill-hold-the-lantern": {
      "duskveil/1": [["b0-100", "proud", { mood: "determined" }]],
      you: [["b0+900", "nod", { mood: "determined" }]],
    },
  },
  "ch3.gate-held": {
    "the-whole-time": {
      duskveil: [["b0", "proud", { mood: "happy", front: true, until: 2200 }]],
      shadopus: [["b1", "nod", { mood: "happy" }]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
  },
  "ch3.yard": {
    "shine-the-light": {
      shadopus: [["b0", "explain", { mood: "focus" }]],
      duskveil: [["b1+900", "worry"]],
      you: [["b0+200", "listen"]],
    },
    boo: { duskveil: [["b0", "offer", { mood: "focus" }]] },
  },
  "ch3.shadow": {
    "which-one": {
      duskveil: [["b0", "sulk"]],
      you: [["b0", "listen"]],
      shadopus: [["b0+200", "listen"]],
    },
    "thats-you": {
      duskveil: [
        ["b0", "think", { mood: "gentle", until: 2100 }],
        ["b1", "nod", { mood: "gentle" }],
      ],
      you: [
        ["b0+200", "listen"],
        ["b1+700", "nod", { mood: "gentle" }],
      ],
    },
    "eyes-everywhere": {
      shadopus: [["b0", "explain"]],
      duskveil: [["b1", "listen"]],
      you: [["b0+300", "listen"]],
    },
    "no-need-to-hide": {
      duskveil: [["b0+300", "nod", { mood: "gentle" }]],
      you: [["b0+300", "laugh", { mood: "gentle" }]],
    },
    mi: { shadopus: [["b0", "proud", { mood: "happy" }]] },
  },
  "ch3.boat": {
    "it-waited": {
      tidefin: [["b0", "hips"]],
    },
    "the-other-oar": {
      shadopus: [["b0+100", "proud", { mood: "happy" }]],
      tidefin: [[1230, "start", { mood: "dizzy" }]],
    },
    "a-gardener": {
      tidefin: [
        ["b0", "think", { mood: "normal", until: 2000 }],
        ["b1", "listen"],
      ],
      duskveil: [["b1", "explain", { mood: "normal", front: true }]],
      you: [["b1+600", "shy", { mood: "gentle" }]],
    },
    "keep-looking": {
      tidefin: [["b0", "hips"]],
      you: [["b0+700", "nod", { mood: "gentle" }]],
      duskveil: [["b0+300", "laugh", { mood: "gentle" }]],
    },
  },
  "ch3.yawn": {
    // The quiet before the next part: its eyes say it.
    "in-its-cup/1": { mystowl: [["b0", "think"]] },
    "not-yet/1": { mystowl: [["b0", "think", { mood: "gentle" }]] },
    "nobody-finished": {
      duskveil: { still: "Falls asleep in the middle of its boo." },
    },
  },
};
