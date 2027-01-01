/**
 * Chapter 1, acted (sheet.ts says how to read one). Wombolder is big, warm and
 * sure of itself until it isn't; Terradon takes its time; Pangrove bounces.
 * Cragmuff and the villagers have faces only, and most are in their pages.
 */
import type { ActingSheet } from "./sheet";

export const CHAPTER_1_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch1.opening": {
    // The ground hums under it: what was that?
    road: {
      you: [
        [1700, "worry"],
        [2950, "listen"],
      ],
    },
    // The rock talks in its sleep.
    wake: {
      you: [["b0+100", "think", { mood: "listening" }]],
      terradon: { still: "Asleep: it says so itself." },
    },
    // Out of the ground, arms up: its pose is the line. You jump, then listen.
    burst: {
      wombolder: [["b0+100", "wave", { until: "b1+900" }]],
      you: [
        [550, "start"],
        [1900, "listen"],
      ],
    },
    // A paw on its own chest for the note; then out to you.
    reply: {
      wombolder: [
        ["b0+100", "explain", { mood: "gentle", until: "b1-500" }],
        ["b1", "offer", { mood: "gentle" }],
      ],
    },
    rock: {
      wombolder: [["b0+200", "point", { mood: "gentle", until: 2400 }]],
    },
  },
  "ch1.planA": {
    "feel-that": {
      // It springs up; then quite still, its ear to the ground.
      wombolder: [
        ["b0", "face", { mood: "happy" }],
        ["b1+200", "nod", { mood: "happy", gaze: "ahead", until: "b1+1300" }],
        ["b1+1700", "listen", { gaze: "down" }],
      ],
      you: [["b1+500", "listen"]],
    },
    "the-hum": {
      terradon: [["b1+100", "proud", { mood: "gentle" }]],
      wombolder: [
        ["b0+100", "explain", { mood: "gentle", until: "b1-600" }],
        ["b1", "listen"],
      ],
      you: [
        ["open", "listen"],
        ["b1+1100", "nod"],
      ],
    },
    "it-naps": {
      wombolder: [["b0", "shrug", { mood: "gentle" }]],
      you: [[1600, "laugh", { mood: "gentle" }]],
    },
    "every-morning": {
      wombolder: [["b0+200", "explain", { mood: "gentle", front: true }]],
    },
    "this-week": {
      wombolder: [["b0+200", "worry", { front: true }]],
    },
    wonky: {
      wombolder: [["b0", "point", { mood: "worried", instead: true }]],
      you: [["b0+400", "worry", { mood: "listening" }]],
    },
    bulldoze: {
      wombolder: [
        ["b0", "hips", { mood: "determined", instead: true }],
        ["b1+300", "listen"],
      ],
      // It has seen this plan before.
      terradon: [["b1", "think"]],
      you: [
        ["open", "listen"],
        ["b1+800", "laugh", { mood: "gentle" }],
      ],
    },
    "coming-with-me": {
      wombolder: [["b0+500", "offer", { mood: "gentle" }]],
      you: [["b0+300", "listen"]],
    },
    softly: {
      wombolder: [
        ["open", "listen"],
        ["b1", "explain", { mood: "gentle" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+900", "nod"],
      ],
    },
    echoes: {
      wombolder: [
        [600, "start", { until: 1700 }],
        ["b0+700", "proud", { mood: "happy", until: "b1-100" }],
        ["b1", "explain", { mood: "normal", front: true }],
      ],
      you: [
        [700, "start", { mood: "listening" }],
        [1900, "listen"],
      ],
    },
    // (Its copy does what it does: both nod their fists together.)
    copy: {
      wombolder: [["b1+100", "explain", { mood: "gentle" }]],
      you: [
        ["b0+600", "listen"],
        ["b1+900", "nod"],
      ],
    },
  },
  "ch1.planB": {
    roof: {
      wombolder: [[1000, "worry"]],
      you: [[1000, "worry"]],
    },
    "three-heads": {
      // A stone on its head, and the mayor looking at it.
      wombolder: [["b1+200", "shy", { paw: "left" }]],
      you: [["b1+400", "laugh", { mood: "gentle" }]],
    },
    over: {
      wombolder: { still: "Both arms up already: nothing got it down yet." },
      you: [["b0+300", "listen"]],
    },
  },
  "ch1.sprout": {
    "twelve-holes": {
      "pangrove/2": [["b1-300", "offer", { mood: "gentle" }]],
      you: [
        ["b0+300", "listen", { mood: "listening" }],
        ["b1+800", "nod"],
      ],
    },
    pointing: {
      pangrove: [["b0", "shrug", { mood: "gentle" }]],
      you: [["b0+300", "think"]],
    },
    probably: {
      pangrove: [["b0", "think", { mood: "gentle" }]],
    },
  },
  "ch1.planC": {
    top: {
      wombolder: { still: "On the top with its arms up, as proud as it gets." },
      you: [["b0+300", "listen", { mood: "happy" }]],
      pangrove: [["b0+600", "nod"]],
    },
    bottom: {
      wombolder: [["b0-400", "shy"]],
      you: [["b0+400", "think"]],
    },
    scout: {
      wombolder: [["b0+300", "point", { mood: "gentle", instead: true }]],
      pangrove: [["b1", "explain", { mood: "gentle" }]],
      you: [["b0", "listen"]],
    },
  },
  "ch1.acorn": {
    card: {
      you: [
        ["open", "listen"],
        ["b1+100", "worry"],
      ],
    },
    // The card is under its arm: it holds that.
    "for-them": { you: [["b0+700", "nod"]] },
    stop: {
      you: [
        [950, "listen"],
        ["b1+900", "nod"],
      ],
    },
    "i-am-here": {
      terradon: [["b0+900", "think", { mood: "gentle" }]],
      you: [
        ["open", "listen"],
        ["b0+900", "laugh", { mood: "gentle" }],
      ],
    },
  },
  "ch1.coach": {
    echoes: { you: [["open", "listen"]] },
    "still-ringing": {
      you: [
        ["open", "listen"],
        ["b1+1200", "think", { mood: "listening" }],
      ],
    },
  },
  "ch1.rump": {
    champion: {
      wombolder: [
        ["open", "listen"],
        [1500, "start", { until: 2600 }],
        ["b1", "hips", { mood: "determined", front: true }],
      ],
      you: [
        ["b0+200", "listen"],
        ["b1+500", "laugh", { mood: "gentle" }],
      ],
    },
    "the-other-me": {
      wombolder: [
        ["b0", "point", { mood: "determined", paw: "right" }],
        [1700, "shrug", { mood: "gentle" }],
      ],
    },
  },
  "ch1.rumpWon": {
    "new-champion": {
      wombolder: [
        ["b0+300", "listen"],
        ["b1", "proud", { mood: "happy", front: true }],
      ],
      you: [
        [300, "cheer", { until: 2400 }],
        ["b1", "laugh", { mood: "gentle" }],
      ],
    },
  },
  "ch1.canyon": {
    "plan-c": {
      wombolder: [["b0", "point", { mood: "determined", instead: true }]],
      terradon: [["b1", "think"]],
      you: [
        ["b0+300", "listen"],
        ["b1+500", "laugh", { mood: "gentle" }],
      ],
    },
    "you-and-i": {
      pangrove: [
        ["b0", "offer", { mood: "gentle", until: 2300 }],
        [2500, "worry"],
      ],
      you: [
        ["b0+300", "listen"],
        [2600, "worry"],
      ],
    },
  },
  "ch1.askWhy": {
    "gate-wins": {
      you: [[1900, "start", { mood: "worried" }]],
      wombolder: [["b1", "shy"]],
      terradon: [[2000, "worry", { mood: "normal" }]],
    },
    "three-plans": {
      wombolder: [["b0", "shrug", { mood: "worried", until: 2350 }]],
      you: [
        ["b0+300", "listen"],
        [2400, "start", { mood: "listening" }],
      ],
    },
    why: {
      terradon: [["b0", "explain", { mood: "gentle" }]],
      wombolder: [
        ["open", "listen"],
        ["b1", "think", { mood: "normal" }],
      ],
    },
    holding: { terradon: [["b0", "nod", { mood: "listening" }]] },
    "once-before": {
      terradon: [
        ["b0", "think", { mood: "listening", front: true, until: 2800 }],
        ["b1", "worry", { until: 4700 }],
      ],
      wombolder: [["open", "listen"]],
    },
    // It wants to shake it awake.
    "planted-what": {
      wombolder: [["b0", "start", { instead: true }]],
      you: [["b0+200", "listen"]],
    },
  },
  "ch1.knock": {
    halt: {
      wombolder: [
        ["open", "listen"],
        ["b1+900", "think", { mood: "listening" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+800", "nod"],
      ],
    },
    "they-want-in": {
      you: [["b0+200", "hips", { mood: "determined" }]],
    },
  },
  "ch1.goAway": {
    // Their backs to us, in a row before the Keeper: nobody moves.
    no: {
      wombolder: { still: "From behind, and it won't budge: that is it." },
    },
  },
  "ch1.goodWhile": {
    "holding-it": {
      wombolder: [
        ["open", "listen"],
        ["b1+100", "worry"],
      ],
      you: [
        [900, "listen"],
        ["b1+300", "worry"],
      ],
      terradon: [["b1+500", "sulk"]],
    },
    "kept-away": {
      wombolder: [
        ["open", "listen"],
        [1450, "start"],
        [2400, "sulk"],
      ],
    },
    "with-your-face": {
      wombolder: [["b0", "explain", { mood: "worried" }]],
      you: [
        ["open", "listen"],
        [1300, "start"],
        [2800, "nod", { mood: "gentle" }],
      ],
      terradon: [["open", "listen"]],
    },
    "did-not-ask": {
      wombolder: [
        ["b0", "offer", { mood: "worried", until: 2500 }],
        [2700, "sulk"],
      ],
      you: [
        ["open", "worry"],
        [3000, "sulk"],
      ],
      terradon: [
        ["open", "listen"],
        [3400, "worry"],
      ],
    },
    "then-dont": {
      wombolder: [
        ["b0", "shy", { until: 2200 }],
        [2300, "listen"],
      ],
      terradon: [["b1", "offer", { mood: "gentle" }]],
      you: [
        ["open", "face", { mood: "gentle" }],
        [2400, "listen"],
      ],
    },
    // They sit down, one after the other: nothing else.
    horns: { you: [[2900, "laugh", { mood: "gentle" }]] },
    "tell-no-one": {
      wombolder: [["b1", "laugh", { mood: "happy", gaze: "ahead" }]],
    },
  },
  "ch1.oneNight": {
    "in-tune": {
      wombolder: [[300, "proud", { mood: "happy" }]],
      you: [[700, "listen", { mood: "gentle" }]],
    },
    "gate-open": {
      wombolder: [
        ["open", "listen"],
        [2700, "cheer"],
      ],
      you: [
        ["b0+200", "listen"],
        [2700, "nod", { mood: "gentle" }],
      ],
    },
    slipped: {
      wombolder: [[1300, "worry"]],
      you: [[1500, "worry"]],
    },
    "royal-order": {
      wombolder: [
        ["open", "listen"],
        ["b1", "think", { mood: "listening" }],
      ],
    },
    "not-only-ours": {
      wombolder: [
        ["b0", "worry", { until: 2700 }],
        ["b1", "hips", { mood: "gentle", front: true }],
      ],
      you: [
        ["open", "listen"],
        ["b1+400", "sulk"],
      ],
      terradon: [["b1+900", "nod"]],
    },
    "pop-up": {
      wombolder: [["b0", "proud", { mood: "gentle", front: true }]],
      you: [[1000, "nod", { mood: "gentle" }]],
    },
    "still-pointing": {
      pangrove: [
        ["b0", "offer", { mood: "gentle", until: 2400 }],
        [2700, "shrug", { mood: "gentle", front: true }],
      ],
      you: [["b0+300", "listen"]],
    },
    "follow-the-water": {
      terradon: [["b0", "point", { mood: "gentle" }]],
    },
  },
};
