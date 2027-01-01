/**
 * Chapter 5, acted (sheet.ts says how to read one). Halcyra plays to a crowd
 * and is kind when nobody looks; Lumoth flutters from lamp to lamp; Sunbara is
 * never in a hurry and lies still on its pond. Many wear sunglasses, so their
 * bodies say it. Prismell and the Promenade have faces only.
 */
import type { ActingSheet } from "./sheet";

const FLOATS_ON = { still: "It lies on the pond and has no wish to move." };

export const CHAPTER_5_ACTING: Readonly<Record<string, ActingSheet>> = {
  "ch5.opening": {
    welcome: {
      tidefin: [["b1", "explain", { front: true }]],
      wombolder: [["b0+1000", "listen", { mood: "hurt" }]],
      you: [["b1+300", "listen", { mood: "hurt" }]],
    },
    sunglasses: {
      wombolder: [["b0", "shrug", { until: 2300 }]],
      tidefin: [["b1", "hips"]],
      you: [["b1+300", "think"]],
    },
    // Three backs before the light: Wombolder turns to answer.
    "ask-the-light": {
      tidefin: { still: "From behind, looking up at the light." },
      wombolder: [["b1+350", "shrug", { front: true }]],
    },
    "at-your-speed": {
      wombolder: [["b0", "nod", { mood: "worried" }]],
      tidefin: [["b1", "nod"]],
      you: [["b0+300", "listen"]],
    },
    "madame-sunny": {
      you: [
        ["b0+300", "listen"],
        ["b1+700", "start"],
      ],
    },
    "nobody-knows-why": {
      you: [
        ["b0+300", "listen"],
        ["b2+800", "nod"],
      ],
    },
    "a-lamp": {
      lumoth: [["b0+500", "cheer", { mood: "happy" }]],
      you: [["b0+300", "start"]],
    },
    "shiny-too": { lumoth: [["b0+300", "cheer"]] },
    "a-tussle-first": {
      lumoth: [
        ["b0", "nod", { until: 2100 }],
        ["b1", "explain"],
      ],
    },
  },
  "ch5.dojo": {
    "fly-with-me": {
      lumoth: [
        ["b0", "nod", { until: 2500 }],
        ["b1", "shrug"],
      ],
      you: [
        ["b0+300", "proud"],
        ["b1+200", "listen"],
      ],
    },
    "night-light": {
      lumoth: [
        ["b0", "proud", { mood: "happy", until: 2550 }],
        ["b1", "sulk", { mood: "sad" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+900", "sulk"],
      ],
    },
    "so-pretty": {
      lumoth: [["b0", "cheer", { mood: "happy" }]],
      you: [["b0+600", "think"]],
    },
    "someone-in-the-pond": {
      lumoth: { still: "From behind, over the bank: the pond is the picture." },
    },
    "not-worried": {
      sunbara: FLOATS_ON,
      "lumoth/1": [["b1", "worry", { mood: "worried" }]],
    },
  },
  "ch5.pond": {
    friend: {
      sunbara: FLOATS_ON,
      lumoth: [["b0+300", "laugh"]],
      you: [["b0+400", "start", { until: 2600 }]],
    },
    lonely: {
      sunbara: FLOATS_ON,
      lumoth: [
        ["b0", "explain", { until: 1900 }],
        ["b2+300", "listen"],
      ],
      you: [["b2+400", "think"]],
    },
    "the-plan": {
      sunbara: [
        ["b0+100", "nod", { until: 2600 }],
        ["b2", "proud", { mood: "happy" }],
      ],
      lumoth: [["b1", "shrug"]],
      you: [
        ["b0+300", "listen"],
        ["b2+500", "laugh"],
      ],
    },
    "wall-of-light": {
      lumoth: [
        ["b0", "point", { until: 3150 }],
        ["b1+200", "shy", { mood: "worried" }],
      ],
      sunbara: [["b0+300", "listen", { mood: "happy" }]],
      you: [["b0+300", "listen"]],
    },
    "ooh-a-mirror": { lumoth: [["b0+250", "cheer"]] },
  },
  "ch5.mirrors": {
    rainbow: {
      you: [
        ["b0", "cheer", { until: 4700 }],
        ["b1", "think"],
      ],
    },
    hush: {
      you: [
        ["b0", "start"],
        ["b1", "listen"],
      ],
    },
    "being-kind": {
      you: [
        ["b0", "listen"],
        ["b1+1200", "sulk"],
      ],
    },
    "street-is-full": {
      sunbara: [["b0+300", "nod"]],
      lumoth: [["b1", "point"]],
      you: [["b1+300", "listen"]],
    },
  },
  "ch5.photo": {
    autograph: {
      you: [["b0+400", "shy"]],
      lumoth: [["b0+700", "cheer"]],
    },
    "ta-daa": {
      halcyra: { still: "Its wings are spread, and it holds that." },
      you: [["b0", "start"]],
      lumoth: [["b0+200", "listen"]],
    },
    "one-photo": {
      halcyra: [["b1", "proud", { mood: "normal" }]],
      you: [["b0+300", "listen"]],
      lumoth: [["b0+800", "cheer"]],
    },
    "the-flash": { lumoth: [["b0+500", "cheer"]] },
    "last-one-standing": {
      sunbara: { still: "It waves from over here: that is the line." },
      halcyra: [["b1+100", "proud", { mood: "focus" }]],
      you: [["b1+800", "hips"]],
      lumoth: [["b1+600", "nod"]],
    },
  },
  "ch5.picture": {
    "all-white": {
      lumoth: [["b1", "proud", { front: true }]],
      halcyra: [["b0+2400", "sulk", { mood: "surprised" }]],
    },
    "thats-once": {
      halcyra: [
        ["b0", "think", { mood: "normal", until: 3200 }],
        ["b1+500", "explain", { mood: "determined" }],
      ],
      you: [["b1+700", "shrug"]],
      sunbara: [["b0+700", "listen", { mood: "happy" }]],
    },
    "doing-you": {
      sunbara: [["b0", "point"]],
      halcyra: [["b0+700", "start", { mood: "surprised" }]],
      you: [["b0+500", "listen"]],
    },
    "an-echo-of-me": {
      halcyra: [["b0+600", "start", { mood: "surprised" }]],
      you: [["b0+600", "laugh"]],
    },
    "they-pick-things-up": {
      sunbara: [["b0", "explain", { front: true, until: "b1-200" }]],
      halcyra: [["b1", "proud", { mood: "normal" }]],
      you: [
        ["b0+300", "listen"],
        ["b1+800", "shrug"],
      ],
    },
  },
  "ch5.court": {
    yuzu: {
      sunbara: [
        ["b0", "think", { mood: "normal", until: 2600 }],
        ["b1", "nod", { mood: "happy" }],
      ],
    },
    "twice-now": {
      halcyra: [["b0", "sulk", { mood: "normal" }]],
      you: [["b0+500", "proud"]],
      lumoth: [["b0+600", "laugh"]],
    },
    "main-character": {
      halcyra: [["b0", "think", { mood: "normal", until: 1630 }]],
      you: [["b0+900", "start"]],
    },
    "me-a-bit": {
      lumoth: [["b0", "shy", { mood: "happy" }]],
      halcyra: [["b1", "proud", { mood: "focus" }]],
      you: [["b0+400", "laugh"]],
    },
    "duel-me": {
      halcyra: [
        ["b0", "explain", { mood: "normal", until: 3300 }],
        ["b1", "proud", { mood: "keen" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+900", "hips"],
      ],
    },
  },
  "ch5.shade": {
    bench: {
      halcyra: [["b0+800", "shy"]],
      you: [["b0+500", "laugh", { mood: "gentle" }]],
    },
    "polished-daily": {
      halcyra: [
        ["b0", "proud", { mood: "normal", until: 3100 }],
        ["b1", "think", { mood: "gentle" }],
      ],
      you: [["b0+300", "listen"]],
    },
    "a-smudge": {
      halcyra: [["b0", "think", { mood: "sad" }]],
      you: [["b0+400", "think", { mood: "listening" }]],
    },
    "a-gray-one": {
      lumoth: [["b0+650", "cheer", { mood: "surprised" }]],
      you: [["b0", "start", { mood: "surprised" }]],
      halcyra: [["b1", "think", { mood: "sad" }]],
    },
    "come-on": {
      halcyra: [["b0+150", "sulk", { until: 3300 }]],
      lumoth: [["b0+600", "listen"]],
      you: [["b0+600", "listen"]],
    },
  },
  "ch5.doorstep": {
    "my-lens": {
      halcyra: [["b0", "explain", { mood: "determined" }]],
      you: [["b1+300", "listen"]],
    },
    "how-many": {
      halcyra: [["b0", "start", { mood: "surprised" }]],
      you: [["b1+500", "laugh"]],
    },
  },
  "ch5.window": {
    "a-deal": {
      halcyra: [["b0+700", "nod", { mood: "gentle" }]],
      you: [["b0+300", "laugh", { mood: "gentle" }]],
    },
    "the-kingfisher": {
      halcyra: [
        ["b0", "listen", { mood: "gentle", until: 4100 }],
        ["b1", "think", { mood: "gentle", front: true }],
      ],
    },
    obviously: {
      halcyra: [["b0", "shy", { mood: "sad", front: true, paw: "left" }]],
    },
  },
  "ch5.atrium": {
    "sir-gleam": {
      halcyra: [["b0", "start", { mood: "surprised" }]],
      you: [["b0+300", "listen"]],
      lumoth: [["b1", "shrug"]],
      sunbara: [["b0+600", "listen", { mood: "happy" }]],
    },
    "no-shadows": {
      halcyra: [["b0", "worry"]],
      lumoth: [["b1", "cheer", { front: true }]],
      you: [["b0+300", "start"]],
      sunbara: [["b1+500", "nod"]],
    },
    "very-warm": {
      sunbara: [
        ["b0", "nod", { mood: "happy", until: 3000 }],
        ["b1", "offer", { mood: "happy" }],
      ],
    },
    "no-photos": {
      halcyra: [["b0", "start"]],
      you: [["b1", "start"]],
    },
    "turn-it-down": {
      sunbara: [["b0", "offer", { mood: "gentle" }]],
    },
    "see-what": {
      halcyra: [
        ["b0", "offer", { mood: "gentle", until: 3700 }],
        ["b1+300", "listen"],
      ],
    },
    // Backs, before the light: what they say is to each other.
    focus: {
      halcyra: { still: "From behind, and sure of it." },
      lumoth: { still: "From behind: it can't look away from the light." },
    },
  },
  "ch5.gray": {
    "dont-look": {
      lumoth: [["b1", "nod", { mood: "gentle" }]],
      sunbara: [["b0+3200", "listen"]],
      you: [["b0+300", "listen"]],
      halcyra: [["b0+300", "sulk"]],
    },
    "if-anyone-saw": {
      you: [
        ["b0+300", "listen"],
        ["b1+900", "sulk"],
      ],
    },
    "turned-it-up": { you: [["open", "listen"]] },
    "favorite-rock": {
      sunbara: [
        ["b0", "explain", { mood: "happy", until: 3300 }],
        ["b2", "nod", { mood: "happy" }],
      ],
    },
    "still-here": {
      lumoth: [["b1", "nod", { mood: "gentle" }]],
      sunbara: [["b0+300", "listen", { mood: "gentle" }]],
      you: [["b1+500", "nod", { mood: "gentle" }]],
      halcyra: [["b0+500", "listen", { mood: "gentle" }]],
    },
    "no-refunds": {
      sunbara: [["b1", "proud", { mood: "happy" }]],
      you: [["b1+600", "laugh"]],
      halcyra: [["b1+700", "nod", { mood: "gentle" }]],
    },
    "something-sang": {
      you: [
        ["b0+300", "listen"],
        ["b1+500", "start", { mood: "surprised" }],
      ],
    },
    "up-to-no-good": {
      you: [["b0+900", "nod", { mood: "determined" }]],
    },
    "you-hid-too": {
      sunbara: [["b0", "explain", { mood: "gentle" }]],
    },
    "find-it": {
      halcyra: [
        ["b0", "think", { mood: "determined", until: 3800 }],
        ["b1", "nod", { mood: "determined" }],
      ],
      you: [
        ["b0+300", "listen"],
        ["b1+900", "nod", { mood: "determined" }],
      ],
    },
  },
  "ch5.dusk": {
    "ive-got-you": { lumoth: [["open", "offer", { mood: "gentle" }]] },
    "same-polish": {
      halcyra: { still: "It goes on polishing as it asks: that is the joke." },
    },
    "thank-you": { halcyra: [["b0", "shy", { mood: "gentle" }]] },
  },
  "ch5.night": {
    "didnt-see": {
      you: [
        ["b0+300", "listen"],
        ["b1+700", "think"],
      ],
    },
    "see-you": {
      sunbara: [["b0", "nod"]],
      halcyra: [["b1", "proud", { mood: "gentle", front: true }]],
      you: [
        ["b0+500", "laugh", { mood: "gentle" }],
        ["b1+500", "listen"],
      ],
    },
    "call-me": {
      halcyra: { still: "It waves with its wing, and its head goes along." },
      you: [["b0+900", "nod", { mood: "gentle" }]],
    },
    "all-by-itself": {
      lumoth: [
        ["b0", "think", { mood: "sad", until: 4200 }],
        ["b1", "nod", { mood: "gentle" }],
      ],
    },
    "your-face": {
      you: [[3100, "start", { mood: "surprised" }]],
      tidefin: [["b0", "explain", { mood: "normal" }]],
      wombolder: [["b1", "worry"]],
    },
    listening: {
      tidefin: [
        ["b0", "shrug", { mood: "normal", front: true, until: 3300 }],
        ["b2", "think", { mood: "listening" }],
      ],
      wombolder: [["b1", "explain", { mood: "worried" }]],
      you: [
        ["b0+300", "listen"],
        ["b2+500", "worry"],
      ],
    },
    "looked-sad": {
      wombolder: [["b0", "sulk"]],
      tidefin: [["b1", "worry"]],
      you: [["b0+300", "worry"]],
    },
  },
};
