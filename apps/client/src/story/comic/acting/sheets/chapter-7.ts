/**
 * Chapter 7, acted (sheet.ts says how to read one). Voltkit is all speed and
 * big words, Coilemur stands still and sees more; stuck together, they slowly
 * stop minding. Auralynx listens, and floats as it always does. The Twins,
 * their ribbon and the town have faces only.
 */
import type { ActingSheet } from "./sheet";

/** On its head, by Coilemur's tail, which has it by its own. */
const UPSIDE_DOWN = [["open", "upended"]] as const;

export const CHAPTER_7_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch7.opening": {
    "rinse-hello": {
      you: [
        ["b0+300", "listen"],
        ["b1+700", "think"],
      ],
    },
    laundry: {
      you: [
        ["b0+300", "start"],
        ["b1+400", "listen"],
      ],
    },
    "off-key": { you: [["b0+300", "listen"]] },
    "way-up": {
      you: [
        ["b0+300", "listen"],
        ["b1+900", "nod", { mood: "determined" }],
      ],
    },
    thwack: {
      voltkit: { still: "It runs by, and is stopped short." },
      you: [["b0+900", "start"]],
    },
    "let-go": { voltkit: UPSIDE_DOWN },
    "let-go/1": { coilemur: [["b0", "shrug", { mood: "normal" }]] },
    stuck: {
      voltkit: UPSIDE_DOWN,
      coilemur: [["b0+400", "think", { mood: "listening" }]],
    },
    "who-leads": {
      voltkit: [
        ["b0", "point", { mood: "normal", until: 2950 }],
        ["b1", "proud", { mood: "happy" }],
      ],
      coilemur: [["b1+500", "sulk", { mood: "normal" }]],
      you: [["b0+300", "start"]],
    },
    clingy: { coilemur: [["b0", "proud"]] },
  },
  "ch7.roof": {
    "good-tussle": {
      voltkit: [
        [330, "start"],
        [850, "dragged"],
        [2030, "bumped"],
        ["b0", "stuck"],
      ],
      you: [["b0+500", "proud"]],
      coilemur: [
        [2130, "bumped", { gaze: "right" }],
        ["b0+400", "laugh", { mood: "gentle" }],
      ],
    },
    attached: {
      coilemur: [["b0", "shrug", { mood: "worried" }]],
      voltkit: [
        ["b1", "think", { mood: "focus", until: 4550 }],
        ["b2", "cheer"],
      ],
      you: [["b0+300", "listen"]],
    },
    "surge-coming": {
      voltkit: [["b0", "worry"]],
      coilemur: [
        ["b1", "explain", { mood: "worried", until: 4900 }],
        ["b2", "hips", { mood: "determined" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b2+600", "nod", { mood: "determined" }],
      ],
    },
  },
  "ch7.listen": {
    "holding-on": {
      coilemur: [["b0", "think", { mood: "worried" }]],
      voltkit: [["b1", "shrug", { mood: "normal" }]],
    },
    "no-idea": {
      coilemur: [["b0", "shrug", { mood: "normal" }]],
      voltkit: [["b0+300", "shy", { mood: "normal" }]],
    },
    "on-the-transformer": {
      voltkit: [["b0", "start", { mood: "surprised" }]],
      coilemur: [["b0+300", "listen"]],
    },
    "on-the-transformer/1": {
      auralynx: { still: "It sits up there, quite at home." },
    },
    tufts: {
      auralynx: [["b0", "listen", { mood: "happy" }]],
      voltkit: [["b0+500", "start", { mood: "surprised" }]],
    },
    "last-of-seven": {
      auralynx: [
        ["b0", "listen", { until: 2850 }],
        ["b1", "explain", { mood: "gentle" }],
      ],
    },
    "two-short": {
      voltkit: [["b0", "explain", { mood: "worried" }]],
      auralynx: [["b0+700", "listen"]],
    },
    "missing-word": {
      auralynx: [["b0", "think", { mood: "gentle" }]],
      voltkit: [
        ["b0+300", "listen"],
        ["b1", "start", { mood: "surprised" }],
      ],
    },
    "missing-word/1": { auralynx: [["b0", "shrug", { mood: "gentle" }]] },
    "to-the-tram": {
      auralynx: [["b0", "point", { mood: "normal" }]],
      coilemur: [["b1", "explain", { mood: "normal" }]],
      you: [["b0+300", "listen"]],
      voltkit: [["b1+600", "cheer"]],
    },
    "one-is-mine": { auralynx: [["b0", "shy", { front: true }]] },
  },
  "ch7.tram": {
    "back-on-the-wire": {
      voltkit: [["b0+200", "cheer"]],
      coilemur: [["b0+400", "nod", { mood: "gentle" }]],
      you: [["b0+300", "laugh", { mood: "gentle" }]],
    },
    "never-late": {
      voltkit: [["b0", "sulk", { mood: "normal" }]],
      coilemur: [["b1+400", "laugh", { mood: "gentle" }]],
    },
    arrives: {
      wombolder: [["b0", "worry"]],
      tidefin: [["b1", "shrug", { mood: "normal", front: true }]],
      you: [["b0+300", "start"]],
    },
    "why-they-came": {
      wombolder: [
        ["b0", "explain", { mood: "worried", front: true, until: "b1-200" }],
      ],
      tidefin: [["b1", "shrug", { mood: "worried" }]],
      you: [["b0+300", "listen"]],
    },
    asleep: {
      wombolder: [["b0+50", "shy", { mood: "happy" }]],
      tidefin: [["b1", "hips", { mood: "happy" }]],
      you: [
        ["b0+500", "laugh", { mood: "gentle" }],
        ["b1+500", "listen"],
      ],
    },
    // It has made up its mind, and the player, who knows more, has not.
    "find-it": {
      wombolder: [["b0", "hips", { mood: "keen", front: true }]],
      tidefin: [["b0+600", "nod", { mood: "determined" }]],
      you: [["b0+700", "worry"]],
    },
    secret: { tidefin: [["b0", "think", { mood: "normal" }]] },
    "being-weird": {
      tidefin: [
        ["b0", "think", { mood: "normal", until: 1250 }],
        [1350, "nod", { mood: "gentle" }],
      ],
    },
  },
  "ch7.marks": {
    "end-of-the-line": {
      voltkit: [["b2", "shrug", { mood: "normal" }]],
      coilemur: [["b2+400", "shy", { mood: "gentle" }]],
      you: [["b0+300", "listen"]],
    },
    captain: {
      coilemur: [
        ["b0", "point", { mood: "surprised", until: 2800 }],
        ["b1", "think", { mood: "worried" }],
      ],
      voltkit: [["b0+300", "start"]],
      you: [["b0+400", "listen"]],
    },
    "the-marks": {
      "coilemur/1": [["b0", "explain", { mood: "normal" }]],
      voltkit: [["b0+1500", "start", { mood: "surprised" }]],
      you: [["b0+400", "listen"]],
    },
    sproing: {
      voltkit: [["b0", "cheer"]],
      "coilemur/1": [["b0+500", "start", { mood: "surprised" }]],
      you: [["b0+700", "nod", { mood: "determined" }]],
    },
  },
  "ch7.bandAfter": { "one-chord": { you: [["b0+300", "cheer"]] } },
  "ch7.yard": {
    "two-minutes": {
      voltkit: [["b0", "shrug", { mood: "normal" }]],
      coilemur: [["b0+500", "listen"]],
      you: [["b0+700", "laugh", { mood: "gentle" }]],
    },
    shush: {
      coilemur: [["b0", "think", { mood: "listening" }]],
      voltkit: [["b1-100", "shy", { mood: "happy" }]],
    },
    superpup: { you: [["b0+300", "listen"]] },
    "last-switch": {
      coilemur: [
        ["b0", "point", { mood: "determined", until: 2800 }],
        ["b1", "explain", { mood: "normal" }],
      ],
      you: [["b1+600", "nod", { mood: "determined" }]],
      voltkit: [["b0+300", "listen"]],
    },
    "right-here": {
      voltkit: [["b0", "shrug", { mood: "happy" }]],
      coilemur: [["b0+500", "laugh", { mood: "gentle" }]],
    },
  },
  "ch7.beat": {
    "a-beat": {
      coilemur: [
        ["b0", "explain", { mood: "normal", until: 3800 }],
        ["b2", "nod", { mood: "gentle" }],
      ],
      voltkit: [["b0+600", "listen", { mood: "happy" }]],
      you: [["b0+300", "listen"]],
    },
    plan: {
      voltkit: [["b0", "think", { mood: "listening" }]],
      coilemur: [
        ["b0+800", "nod", { mood: "normal", until: 2600 }],
        ["b1+150", "shrug", { mood: "happy" }],
      ],
      you: [["b0+300", "listen"]],
    },
    // Three backs on the stair.
    "the-climb": {
      coilemur: { still: "From behind, on the stair, watching the Ring." },
      voltkit: { still: "From behind, on Coilemur's tail." },
    },
  },
  "ch7.ring": {
    top: {
      voltkit: { still: "It leans back on the tail that carried it." },
      coilemur: [["b1", "sulk", { mood: "normal" }]],
      you: [["b1+400", "laugh", { mood: "gentle" }]],
    },
    "why-not-let-go": { coilemur: [["b0", "offer", { mood: "gentle" }]] },
    "we-know": { coilemur: [["b0", "start", { mood: "surprised" }]] },
    "tussle-first": {
      coilemur: [
        ["b0", "explain", { mood: "normal", until: 2900 }],
        ["b1", "hips", { mood: "determined" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+500", "nod", { mood: "determined" }],
      ],
      voltkit: [["b2", "shrug", { mood: "normal" }]],
    },
  },
  "ch7.answer": {
    "good-here": {
      coilemur: [
        ["b0", "start", { mood: "surprised", until: 2350 }],
        ["b1", "sulk", { mood: "gentle" }],
      ],
      voltkit: [
        ["b0+600", "listen"],
        ["b2", "shy", { mood: "happy" }],
      ],
    },
    "a-pair": {
      you: [
        ["b0+300", "laugh", { mood: "gentle" }],
        ["b1+800", "nod", { mood: "gentle" }],
      ],
    },
  },
  "ch7.lastNote": {
    "the-wrong-note": {
      voltkit: [["b0", "start", { mood: "surprised" }]],
      auralynx: [["b1", "listen", { mood: "worried" }]],
    },
    "so-where": {
      wombolder: [["b0", "think", { mood: "normal" }]],
      auralynx: [["b1", "point", { mood: "normal" }]],
      you: [["b1+500", "worry"]],
    },
    "the-hunt": {
      cindrake: [["b0", "hips", { mood: "determined", instead: true }]],
    },
    "the-hunt/1": {
      tidefin: [["b0", "explain", { mood: "gentle", front: true }]],
      you: [["b0+500", "worry"]],
    },
    promise: {
      pyranda: [["b0", "worry"]],
      cindrake: { still: "It strides off and calls back as it goes." },
    },
    "promise/1": {
      pyranda: [["b0", "sulk", { mood: "worried", front: true }]],
    },
    "the-owl": {
      voltkit: [["b0", "explain", { mood: "worried" }]],
      mystowl: [["b0+700", "listen", { mood: "normal" }]],
    },
    "the-owl/1": { voltkit: [["b0", "shrug", { mood: "worried" }]] },
  },
};
