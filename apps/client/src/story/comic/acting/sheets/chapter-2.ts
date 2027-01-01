/**
 * Chapter 2, acted (sheet.ts says how to read one). Tidefin says it needs
 * nobody and its body gives it away; Glacelle is cool and dry, and small in
 * every move; Mossloth hardly wakes. Crabalot and the crew have faces only.
 * The order is under Tidefin's right paw: the left one talks.
 */
import type { ActingSheet } from "./sheet";

export const CHAPTER_2_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch2.pearls": {
    "land-creature": {
      glacelle: [["b1+300", "explain", { mood: "gentle", front: true }]],
      tidefin: [
        ["b0", "think", { mood: "normal" }],
        [3400, "shy"],
      ],
      you: [
        ["b0", "laugh", { mood: "gentle", until: 2600 }],
        [3000, "listen"],
      ],
    },
    echoes: {
      glacelle: [
        ["b0", "point", { mood: "normal", until: 1500 }],
        [1600, "explain", { mood: "normal", front: true, until: 2800 }],
      ],
      you: [["b0+200", "listen"]],
      "tidefin/1": [
        ["b1+100", "start", { until: 4200 }],
        [4400, "hips", { mood: "determined" }],
      ],
    },
    "my-line": {
      "tidefin/1": [["b0+50", "point", { mood: "determined" }]],
    },
    marbles: {
      glacelle: [["b1", "offer", { mood: "worried" }]],
      you: [
        ["b0+200", "listen"],
        ["b1+1300", "nod"],
      ],
      // It is off after them before it has done talking.
      "tidefin/1": [["b2+300", "laugh"]],
    },
  },
  "ch2.wreck": {
    "all-of-them": {
      tidefin: [
        ["b1+300", "hips", { mood: "proud", front: true, paw: "left" }],
      ],
      glacelle: [["b1+400", "think", { mood: "normal" }]],
      you: [["b0+300", "shy", { mood: "gentle" }]],
    },
    "washed-up": { you: [["open", "worry"]] },
    "the-scroll": {
      tidefin: [
        ["b0", "explain", { mood: "ashamed", until: 2150 }],
        ["b1+200", "start", { gaze: "down" }],
      ],
      you: [["open", "listen"]],
      // Dry as ice: one nod at the scroll.
      glacelle: [["b1+100", "nod"]],
    },
    obviously: {
      tidefin: [["b0", "hips", { mood: "determined" }]],
      you: [[900, "laugh", { mood: "gentle" }]],
      glacelle: [[1100, "think"]],
    },
    "riding-it": {
      "tidefin/1": [
        [
          "b0",
          "explain",
          { mood: "proud", front: true, paw: "left", until: 2500 },
        ],
        ["b1+100", "listen"],
      ],
      you: [
        ["b0", "laugh", { mood: "gentle", until: 2300 }],
        [2900, "worry"],
      ],
      glacelle: [["b1-700", "point", { mood: "worried" }]],
    },
  },
  "ch2.roof": {
    fleet: {
      you: [
        ["open", "listen"],
        ["b1+500", "laugh", { mood: "gentle" }],
      ],
    },
    "crew-list": {
      you: [
        ["open", "listen"],
        ["b0+1700", "nod"],
      ],
    },
  },
  "ch2.roof-clear": {
    clear: {
      you: [
        ["b0+100", "laugh", { mood: "gentle", until: 3100 }],
        ["b1+500", "listen"],
      ],
    },
  },
  "ch2.slide": {
    "made-a-slide": {
      glacelle: [["b0-100", "shrug", { mood: "gentle" }]],
    },
    again: { glacelle: [["b1", "proud", { mood: "gentle", front: true }]] },
  },
  "ch2.rules": {
    "i-go-first": {
      glacelle: [["b0", "hips", { mood: "determined" }]],
      you: [["b0+200", "listen", { mood: "normal" }]],
    },
    "the-rules": {
      glacelle: [
        ["b0+200", "listen"],
        ["b1", "nod", { mood: "normal" }],
      ],
      you: [["b1", "laugh", { mood: "gentle" }]],
    },
    "one-more-in-line": {
      you: [[1900, "listen"]],
      glacelle: [["b0+500", "think"]],
    },
  },
  "ch2.ice": {
    together: {
      glacelle: [["b0", "nod", { mood: "gentle" }]],
      you: [["b0+900", "laugh", { mood: "gentle" }]],
    },
    "not-mean": {
      glacelle: [
        ["b0", "explain", { mood: "gentle", until: 2300 }],
        ["b1", "sulk"],
      ],
      you: [["open", "listen"]],
    },
    alone: {
      glacelle: [["open", "sulk"]],
      you: [
        ["open", "listen"],
        [1900, "sulk"],
      ],
    },
  },
  "ch2.reeds": {
    snoring: {
      tidefin: [["b0", "start"]],
      you: [["b0+300", "listen", { mood: "listening" }]],
    },
    "the-note": {
      tidefin: [["b0", "point", { mood: "listening", until: 2700 }]],
      mossloth: [["b1", "nod"]],
      you: [["b1+300", "laugh", { mood: "gentle" }]],
    },
    "things-grow": {
      tidefin: [["b0", "point", { mood: "worried", instead: true }]],
      you: [["open", "worry"]],
      mossloth: [["b1", "proud", { mood: "happy" }]],
    },
    "came-by-itself": {
      tidefin: [["b0", "point", { mood: "determined" }]],
      you: [["b0", "start", { mood: "listening" }]],
    },
  },
  "ch2.came": {
    eventually: {
      mossloth: { still: "It waves, slowly, and then it sits down." },
      you: [["b0+800", "laugh", { mood: "gentle" }]],
    },
  },
  "ch2.stuck": {
    "my-face": {
      "glacelle/1": [
        ["b0", "hips", { mood: "determined", until: 2700 }],
        ["b1", "explain", { mood: "normal", front: true }],
      ],
      "tidefin/1": [["b0+200", "listen"]],
      you: [["b0+300", "listen"]],
    },
    watch: {
      "tidefin/1": [["b0", "proud", { front: true, until: 2500 }]],
      "glacelle/1": [["b0+900", "think"]],
    },
    "little-help": {
      "tidefin/1": [
        [1500, "start", { mood: "surprised", until: 2600 }],
        ["b0+700", "shy", { gaze: "left" }],
      ],
      you: [[1500, "start", { mood: "worried" }]],
      "glacelle/1": [["b0+300", "nod"]],
    },
  },
  "ch2.marsh": {
    thanks: {
      tidefin: [
        ["b0", "explain", { mood: "normal", until: 2500 }],
        ["b1", "shy"],
      ],
    },
    no: { tidefin: [["b0-300", "proud", { mood: "happy" }]] },
    "half-right": {
      tidefin: [
        ["b0", "cheer", { mood: "happy", until: 1900 }],
        ["b1-200", "start"],
      ],
      you: [["b1", "listen"]],
      glacelle: [["b1+100", "listen"]],
    },
    "left-two": {
      glacelle: [["b0+450", "explain", { mood: "worried", front: true }]],
      tidefin: [["open", "listen"]],
      you: [["b0+200", "listen"]],
    },
  },
  "ch2.practice": {
    "nobody-laugh": {
      tidefin: [
        ["b0", "think", { mood: "listening" }],
        [2600, "laugh"],
      ],
      you: [[1400, "laugh"]],
      glacelle: [["b1", "hips", { mood: "determined", gaze: "left" }]],
    },
  },
  "ch2.idol": {
    // Small, from behind, before its throne: they stand their ground.
    "not-related": {
      tidefin: { still: "From behind, and flat: it says it standing still." },
    },
    "my-waves": {
      tidefin: [["b0", "nod"]],
    },
  },
  "ch2.ending": {
    "everybody-leaves": {
      glacelle: [
        ["open", "listen"],
        ["b1", "sulk"],
      ],
      tidefin: [
        ["open", "listen"],
        ["b1", "sulk"],
      ],
      you: [
        ["open", "listen"],
        ["b1", "sulk"],
      ],
    },
    "nobody-left": {
      tidefin: [["b0+200", "offer", { mood: "gentle" }]],
    },
    sorry: {
      tidefin: [
        ["open", "listen"],
        ["b1+1500", "nod", { mood: "gentle" }],
      ],
      glacelle: [["open", "listen"]],
      you: [["open", "listen"]],
    },
    "what-is-it": {
      glacelle: [["b0", "think", { mood: "normal" }]],
      tidefin: [["b0+900", "listen"]],
      you: [["b0+900", "listen"]],
    },
    "not-the-sea": { tidefin: [["open", "listen"]] },
    "one-more-go": {
      tidefin: [["b0+300", "cheer"]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "on-time": {
      glacelle: [["open", "laugh"]],
      you: [[700, "cheer"]],
      tidefin: [[1000, "cheer"]],
    },
    bottle: {
      tidefin: [["open", "think", { mood: "listening" }]],
      you: [["open", "listen"]],
    },
    "note-to-self": {
      tidefin: [["b0", "explain", { mood: "normal" }]],
      glacelle: [
        ["open", "listen"],
        ["b1", "explain", { mood: "normal" }],
      ],
    },
    "what-gardener": {
      tidefin: [["b0", "shrug", { mood: "normal" }]],
    },
    easy: {
      glacelle: [["b0", "point", { mood: "normal" }]],
      tidefin: [["b1", "hips", { mood: "gentle", front: true }]],
      you: [["b1+700", "nod"]],
    },
    "went-dark": {
      glacelle: [[2600, "worry"]],
      you: [[2200, "worry"]],
      tidefin: [[3000, "start", { mood: "worried" }]],
    },
    "who-stays": {
      glacelle: [["b0", "offer", { mood: "gentle" }]],
      you: [["b0+300", "listen"]],
      tidefin: [["b0+600", "listen"]],
    },
    "come-back": {
      you: [[1700, "sulk"]],
      glacelle: [["b0+900", "laugh", { mood: "gentle" }]],
    },
    coming: {
      tidefin: [["b0-100", "offer", { mood: "gentle" }]],
      you: [[1000, "nod", { mood: "gentle" }]],
    },
  },
};
