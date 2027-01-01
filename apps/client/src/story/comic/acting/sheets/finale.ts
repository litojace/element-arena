/**
 * The finale, acted (sheet.ts says how to read one). Loud on the way in, and
 * quiet from the moment they see whom they came for: there a face, a nod or
 * nothing is enough. The Keepers, the villagers and the little one have the
 * faces their pages give them; Echoes only what they copied.
 */
import type { ActingSheet } from "./sheet";

const IN_THE_MEMORY = { still: "It is part of the memory's picture." };

export const FINALE_ACTING: Readonly<Record<string, ActingSheet>> = {
  "c8.opening": {
    road: {
      cindrake: [["b0", "cheer", { mood: "determined", instead: true }]],
      voltkit: [["b1", "hips", { instead: true, front: true }]],
      you: [["b1+500", "laugh", { mood: "gentle" }]],
    },
    // Its whole face is the page's own move, at 1500.
    hello: {
      wombolder: [
        ["b0", "explain", { mood: "gentle", until: 1300 }],
        [2500, "laugh", { mood: "gentle" }],
      ],
      you: [["b0+500", "listen"]],
    },
    boulder: {
      wombolder: [
        ["b0", "hips", { mood: "normal", until: 1900 }],
        ["b1+700", "laugh", { mood: "gentle" }],
      ],
      terradon: [["b1", "think", { mood: "gentle" }]],
      pangrove: [["b1+1400", "think", { mood: "worried" }]],
      you: [["b0+300", "listen"]],
    },
    "sprout-down": {
      pangrove: [
        ["b0", "worry", { until: 2450 }],
        ["b1", "shrug", { mood: "worried" }],
      ],
      wombolder: [["b0+500", "listen"]],
      you: [["b1+500", "worry"]],
    },
    echoes: {
      shadopus: [
        ["b0", "explain", { mood: "normal", until: 3500 }],
        ["b1+500", "sulk", { mood: "normal" }],
      ],
      cindrake: [
        ["b1", "hips", { mood: "determined", instead: true, front: true }],
      ],
      you: [
        ["b0+300", "listen", { until: 3900 }],
        ["b1+300", "start"],
      ],
    },
  },
  "c8.tunnel": {
    whispering: {
      cindrake: [["b0", "shy", { mood: "keen" }]],
      you: [["b0+600", "laugh", { mood: "gentle" }]],
    },
    // It digs by its page's own moves.
    dig: {
      pangrove: [["b0", "proud", { mood: "happy" }]],
      wombolder: [["b0+700", "laugh", { mood: "gentle" }]],
      cindrake: [
        [
          "b1",
          "hips",
          { mood: "keen", instead: true, front: true, until: 3800 },
        ],
      ],
      you: [["b1+600", "laugh", { mood: "gentle" }]],
    },
    "old-ones": {
      cindrake: [
        ["b0", "point", { mood: "surprised", instead: true, until: 2500 }],
        ["b1+500", "listen"],
      ],
      auralynx: [["b1", "explain", { mood: "gentle" }]],
      you: [["b0+400", "listen"]],
    },
    guarding: {
      auralynx: [["b0", "think", { mood: "sad" }]],
      cindrake: [["b0+700", "listen"]],
    },
    "guarding/1": { cindrake: [["b0", "shrug", { mood: "gentle" }]] },
  },
  "c8.reveal": {
    "first-tussle": {
      cindrake: [
        ["b0", "point", { mood: "surprised", until: 2400 }],
        ["b1+400", "listen", { mood: "gentle" }],
      ],
      auralynx: [["b1", "nod", { mood: "gentle" }]],
      you: [["b0+500", "listen", { mood: "gentle" }]],
    },
    // The cave shouts it back at them.
    "come-out": {
      cindrake: [
        ["b0", "cheer", { mood: "determined", instead: true, until: 1700 }],
        [1950, "start"],
      ],
      you: [[2250, "worry"]],
    },
    everybody: {
      pyranda: [["open", "listen", { mood: "gentle" }]],
      cindrake: { still: "It stands in the scenery, and its face falls." },
    },
    "scared-of-me": { duskveil: [["b0", "shy", { mood: "sad" }]] },
    "wrong-note": { auralynx: [["b0", "nod", { mood: "gentle" }]] },
    "dont-snuff": {
      pyranda: [["b0", "think", { mood: "worried" }]],
      cindrake: [["b1", "hips", { mood: "determined" }]],
    },
    // The quietest page of all: three short lines, and it looks up at last.
    mystowl: {
      mystowl: [
        ["b0", "shy", { until: 5900 }],
        ["b1", "face", { mood: "normal" }],
        ["b2", "nod", { mood: "gentle" }],
      ],
      you: [["b2+600", "nod", { mood: "gentle" }]],
    },
    "i-was-wrong": {
      wombolder: [["b0", "shy"]],
      tidefin: [["b1", "nod", { mood: "ashamed" }]],
    },
    "one-hoof": { you: [[1500, "listen", { mood: "gentle" }]] },
    "this-side": {
      tidefin: [
        ["b0", "shrug", { mood: "worried", front: true, until: 3650 }],
        ["b1+400", "listen"],
      ],
      wombolder: [["b1", "explain", { mood: "worried", until: 5600 }]],
      cindrake: [["b2", "hips", { mood: "determined" }]],
    },
  },
  "c8.seed": {
    "sat-down": {
      voltkit: [
        ["b0", "start", { until: 5300 }],
        ["b1+600", "listen", { mood: "gentle" }],
      ],
      auralynx: [["b1", "explain", { mood: "gentle" }]],
      you: [["b1+900", "listen", { mood: "gentle" }]],
    },
    "up-already": {
      mossloth: { still: "It lies on its mountain, and hardly wakes." },
      wombolder: [["b0+500", "start"]],
      you: [["b0+300", "listen"]],
    },
    "you-planted-it": {
      wombolder: [["b0", "start", { mood: "surprised", instead: true }]],
      you: [["b0+500", "start"]],
    },
    "day-we-met": { terradon: IN_THE_MEMORY, mossloth: IN_THE_MEMORY },
    "wobble-stopped": {
      terradon: [
        ["b0", "cheer", { instead: true, until: 2900 }],
        ["b1+500", "listen"],
      ],
      mossloth: [
        ["b1", "nod", { mood: "gentle", until: 5500 }],
        ["b2", "think", { mood: "gentle" }],
      ],
    },
    "ask-the-gardener": {
      terradon: [
        ["b0", "explain", { mood: "normal", until: 2900 }],
        ["b1", "shy"],
      ],
      mossloth: [["b1+800", "laugh", { mood: "gentle" }]],
    },
    "very-polite": {
      tidefin: [
        ["b0", "shrug", { mood: "worried", instead: true, until: 3100 }],
        ["b1+900", "sulk"],
      ],
      mossloth: [["b1", "nod", { mood: "gentle" }]],
    },
    "seven-names": { voltkit: [["b0", "cheer"]] },
    "sang-along": {
      pyranda: [
        ["b0", "point", { mood: "surprised", until: 2400 }],
        ["b1+600", "listen", { mood: "gentle" }],
      ],
      auralynx: [
        ["b1", "explain", { mood: "gentle", front: true, until: 5500 }],
        ["b2", "nod", { mood: "gentle" }],
      ],
      you: [
        ["b1+300", "listen", { mood: "gentle", until: 7500 }],
        ["b3+300", "laugh"],
      ],
    },
    "just-new": {
      auralynx: [["b0", "explain", { mood: "gentle" }]],
      wombolder: [
        ["b0+500", "listen", { until: 3800 }],
        ["b1", "offer", { mood: "gentle" }],
      ],
    },
    "seven-land": { you: [[600, "start"]] },
    "holding-its-roof": {
      wombolder: [
        ["b0+600", "listen", { until: 3800 }],
        ["b1", "think", { mood: "surprised" }],
      ],
      you: [["b0+300", "listen"]],
    },
    "was-kicking": {
      wombolder: [["b0+400", "start"]],
      you: [["b0+900", "laugh", { mood: "gentle" }]],
    },
    "small-light": {
      pyranda: [
        ["b0+500", "listen", { until: 4800 }],
        ["b1", "proud", { mood: "gentle" }],
      ],
      you: [["b0+300", "listen", { mood: "gentle" }]],
    },
    "one-each": {
      you: [
        ["b0+300", "listen", { until: 3200 }],
        ["b1+400", "cheer", { until: 5500 }],
        ["b2+300", "listen", { mood: "gentle" }],
      ],
    },
    "walk-it-through": {
      you: [
        ["b0+300", "start", { until: 2500 }],
        [3600, "nod", { mood: "determined" }],
      ],
    },
  },
  "c8.shy": {
    "deep-breath": {
      you: [
        [4000, "start", { until: 5300 }],
        ["b0+300", "listen", { mood: "gentle" }],
      ],
    },
    "nobody-look": { you: [["b0+300", "start", { until: 3000 }]] },
    "scared-to-sing": {
      voltkit: [
        ["b0", "shrug", { mood: "worried", until: 2850 }],
        ["b1+500", "listen"],
      ],
      pyranda: [["b1", "shy", { mood: "gentle" }]],
      auralynx: [["b2", "think", { mood: "gentle" }]],
      you: [["b2+800", "think", { mood: "listening" }]],
    },
    "sniper-rule": {
      halcyra: [
        ["b0", "face", { mood: "proud" }],
        ["b1", "nod", { mood: "gentle" }],
      ],
    },
    ting: { halcyra: [["b0", "nod"]] },
    // It has nothing to say: it looks to who does.
    "your-line": {
      wombolder: [
        ["b0", "think", { mood: "listening", until: 2700 }],
        [2850, "nod", { mood: "gentle" }],
      ],
    },
  },
  "c8.bump": {
    "dirt-in-my-eye": {
      terradon: [
        ["b0", "listen", { mood: "happy", until: 2600 }],
        ["b1", "proud", { mood: "gentle" }],
      ],
      wombolder: [["b2", "sulk"]],
      you: [["b2+700", "listen", { mood: "gentle" }]],
    },
    "what-do-we-call-it": {
      wombolder: [
        ["b0", "think", { mood: "gentle", until: 2600 }],
        ["b1+500", "laugh"],
      ],
      cindrake: [["b1", "hips", { instead: true, front: true }]],
      you: [["b1+900", "laugh"]],
    },
    "fan-fawn-fawnfare": { you: [[5500, "cheer"]] },
    "nobody-move": {
      astrabun: [["b0", "shy", { mood: "gentle" }]],
      voltkit: [["b1", "think", { mood: "normal" }]],
    },
    "two-notes-meet": {
      auralynx: [["b1", "nod", { mood: "gentle" }]],
      voltkit: [["b0+500", "listen"]],
    },
    "since-hello": {
      auralynx: [["b0", "nod", { mood: "gentle" }]],
      voltkit: [["b0+900", "start"]],
      astrabun: [["b0+700", "listen", { mood: "gentle" }]],
    },
  },
  "c8.evening": {
    "the-bench": {
      mossloth: [["open", "proud", { mood: "happy" }]],
      terradon: [["open", "think", { mood: "gentle" }]],
    },
    "was-i-wrong": {
      mossloth: [["open", "proud", { mood: "happy" }]],
      terradon: [["open", "laugh", { mood: "gentle" }]],
    },
    "wake-me": { mossloth: [["open", "think", { mood: "gentle" }]] },
    // Its friends leave on both sides: it turns to the one it waves off, and
    // has its back to us again.
    "everybody-visits": {
      you: [["b0+900", "wave", { faces: "left", until: "b1-300" }]],
    },
    "dont-knock": { you: [["b1+900", "nod"]] },
    "just-off": { you: [["b0+500", "wave", { faces: "left", until: 4600 }]] },
    "roads-open": {
      wombolder: [
        ["b0", "offer", { mood: "happy", until: 3000 }],
        ["b1", "shrug", { mood: "happy", front: true }],
      ],
      you: [["b1+800", "laugh"]],
    },
    "good-at-waiting": {
      tidefin: [
        ["b0", "proud", { until: 4300 }],
        [4450, "think", { mood: "gentle" }],
      ],
      wombolder: [["b0+900", "laugh"]],
      you: [["b0+500", "nod"]],
    },
    "its-manners": { you: [[5000, "laugh", { mood: "gentle" }]] },
  },
};
