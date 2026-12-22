/**
 * Chapter 2's opening comic, before its first stage (T1): panels 1 to 3b
 * of docs/story/chapter-2.md on claude/story-design (section 10,
 * "Opening", with their drawing and motion notes).
 */
import type { ThingInHand } from "../comic-types";
import { previously } from "../previously";
import { chapter2 } from "./chapter-2";
import { CHAPTER_1_ONE_NIGHT } from "./chapter-1-one-night";

/** The royal order from Pillarfoot's well, damp, under your arm. */
const ORDER_UNDER_ARM: ThingInHand = {
  picture: "shallows-order",
  x: 17,
  up: -6,
  width: 40,
  tilt: -10,
  tucked: true,
};

/** Where Tidefin stands on the boardwalk as it talks to you (3, 3a). */
const TIDEFIN_ON_DECK = { x: 60, bottom: 14, height: 41 } as const;

export const CHAPTER_2_OPENING = chapter2("opening", { before: "c2-t1" }, [
  // Panel 0: the letter in Pillarfoot's well, as chapter 1 left it.
  previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
    caption: "story.ch2.before.last",
    cue: "water",
  }),
  {
    // Panel 1 · establishing · eye level, from the ladder's top · 7.5 s.
    id: "flats",
    panels: [
      {
        backdrop: "shallows-wide",
        width: 1,
        ms: 7500,
        cues: [
          { at: 200, cue: "gull" },
          { at: 1100, cue: "drip" },
          { at: 2900, cue: "wobble" },
        ],
        // From the Wreck across the Flats to Driftdock; the ladder's
        // head, nearest, slides most.
        camera: {
          from: { x: 5, y: 0, zoom: 1.11 },
          to: { x: -5, y: 0, zoom: 1.11 },
          ms: 3000,
        },
        actors: [
          {
            // It turns to watch the bubble go by, and blinks at it.
            who: "you",
            pose: "idle",
            facing: "right",
            turns: [{ at: 3400, facing: "left" }],
            beats: [{ at: 3600, pose: "blink" }],
            tag: true,
            has: ORDER_UNDER_ARM,
            spot: { x: 47, bottom: 15, height: 30 },
          },
          {
            // Past the boats on the roofs, across in front of you.
            who: "barnacleAdrift",
            pose: "sit",
            facing: "down",
            begins: { x: 90 },
            legs: [
              { at: 1500, ms: 3100, to: { x: 3 } },
              { at: 4600, ms: 2900, to: { x: 0 } },
            ],
            spot: { x: 24, bottom: 22, height: 30 },
            noShadow: true,
          },
        ],
        bubbles: [
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.holdOn",
            left: 4,
            right: 46,
            top: 25,
            at: 4300,
          },
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.teaTime",
            left: 4,
            right: 46,
            top: 38,
            at: 5700,
          },
        ],
        caption: "story.ch2.opening.place",
        captionAt: 1400,
      },
    ],
  },
  {
    // Panel 2 · wide · low angle · 4 s: the tide comes in at once.
    id: "decree",
    panels: [
      {
        backdrop: "shallows-surging",
        width: 1,
        ms: 4600,
        cues: [
          { at: 200, cue: "wave" },
          { at: 2400, cue: "corkPop" },
        ],
        // From the wave up to the idol.
        camera: {
          from: { x: 0, y: -4, zoom: 1.12 },
          to: { x: 0, y: 5, zoom: 1.12 },
          ms: 2400,
        },
        shake: { at: 700, strength: "light" },
        actors: [
          {
            // Braced at the deck's edge: big eyes, not hurt.
            who: "you",
            pose: "idle",
            facing: "right",
            beats: [{ at: 600, pose: "hurt" }],
            moods: [{ at: 600, mood: "focus" }],
            noShadow: true,
            has: ORDER_UNDER_ARM,
            spot: { x: 24, bottom: -12, height: 58 },
          },
        ],
        sounds: [
          {
            text: "FWOOOSH",
            x: 62,
            bottom: 26,
            tilt: -6,
            size: "loud",
            at: 700,
          },
          { text: "POP", x: 64, bottom: 80, tilt: 6, size: "soft", at: 2400 },
          {
            text: { line: "story.ch2.opening.decree" },
            x: 30,
            bottom: 60,
            tilt: -2,
            size: "loud",
            at: 2900,
          },
        ],
      },
    ],
  },
  {
    // Panel 3 · medium close · 4 s: Tidefin, out of the water.
    id: "tidefin",
    panels: [
      {
        backdrop: "shallows-flooded",
        width: 1,
        ms: 5000,
        cues: [
          { at: 50, cue: "splash" },
          { at: 900, cue: "wetSteps" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: -2, y: 0, zoom: 1.08 },
          ms: 1900,
        },
        shake: { at: 620, strength: "light" },
        props: [
          {
            picture: "shallows-spray",
            spot: { x: 72, bottom: 24, height: 52 },
            at: 60,
            over: 180,
            until: 520,
            grow: {
              from: { x: 0.6, y: 0.2 },
              about: { x: 72, y: 76 },
              at: 60,
              ms: 420,
            },
          },
        ],
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 300, mood: "focus" }],
            beats: [{ at: 1300, pose: "blink" }],
            spot: { x: 26, bottom: 14, height: 38 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            mood: "happy",
            moods: [{ at: 3500, mood: "focus" }],
            begins: { x: 13, up: -14 },
            legs: [{ at: 120, ms: 500, to: { x: 0, up: 0 }, leap: 22 }],
            comes: { at: 80, ms: 140 },
            has: {
              ...ORDER_UNDER_ARM,
              tucked: false,
              x: 19,
              up: -5,
              tilt: -20,
            },
            spot: TIDEFIN_ON_DECK,
          },
        ],
        sounds: [
          {
            text: "SPLOOSH",
            x: 68,
            bottom: 62,
            tilt: 7,
            size: "loud",
            at: 200,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.sameSeal",
            left: 14,
            right: 34,
            top: 5,
            at: 1100,
          },
          {
            who: "tidefin",
            line: "story.ch2.opening.alone",
            left: 14,
            right: 34,
            top: 20,
            at: 2900,
          },
        ],
      },
    ],
  },
  {
    // Panel 3a · medium, over your shoulder · waits for your reply.
    id: "reply",
    panels: [
      {
        backdrop: "shallows-flooded",
        width: 1,
        ms: 1400,
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.05 },
          ms: 3000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            mood: "happy",
            spot: { ...TIDEFIN_ON_DECK, x: 62 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "up",
            noShadow: true,
            spot: { x: 22, bottom: -34, height: 92 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "quips.tidefin.duel",
            left: 40,
            right: 4,
            top: 9,
            at: 300,
          },
        ],
      },
    ],
    replies: [
      { id: "related", line: "story.ch2.opening.related" },
      { id: "fast", line: "story.ch2.opening.fast" },
    ],
  },
  {
    // Panel 3b · close · 3 s, only after "Are you two related?": the
    // smile stuck in place, a look at the idol and back.
    id: "related",
    after: "related",
    panels: [
      {
        backdrop: "shallows-flooded-close",
        width: 1,
        ms: 3400,
        cues: [{ at: 200, cue: "lap", volume: 0.6 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.04 },
          to: { x: 0, y: 0, zoom: 1.04 },
          ms: 3000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "down",
            mood: "happy",
            moods: [
              { at: 1400, mood: "normal" },
              { at: 2300, mood: "happy" },
            ],
            turns: [
              { at: 1500, facing: "right" },
              { at: 2150, facing: "down" },
            ],
            beats: [{ at: 2300, pose: "blink" }],
            noShadow: true,
            spot: { x: 27, bottom: -34, height: 104 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.notRelated",
            left: 50,
            right: 5,
            top: 14,
            at: 400,
          },
          {
            who: "tidefin",
            line: "story.ch2.opening.mightBe",
            left: 50,
            right: 5,
            top: 32,
            at: 2300,
          },
        ],
      },
    ],
  },
]);
