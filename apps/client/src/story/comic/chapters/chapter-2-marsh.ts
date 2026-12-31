/**
 * Chapter 2 after its fifth stage (T5): panels 8 and 9, a thank-you, and
 * what a popped Echo does to the ground (docs/story/chapter-2.md).
 */
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";
import { wearing } from "./wearing";

/** Tidefin close; you in profile (8). */
const FACE_TO_FACE: ComicActor[] = [
  {
    who: "tidefin",
    pose: "idle",
    facing: "right",
    noShadow: "cut off",
    has: ORDER_ON_CHEST,
    spot: { x: 32, bottom: -38, height: 93 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "left",
    noShadow: "cut off",
    spot: { x: 82, bottom: -38, height: 86 },
  },
];

/** Where the last Echo stands, and the wet sand its ring runs over (9). */
const ECHO_AT = { x: 60, bottom: ROW.marsh } as const;
const POP_AT = 700;

export const CHAPTER_2_MARSH = chapter2("marsh", { after: "c2-t5" }, [
  {
    // Panel 8 · close · eye level · 3.5 s, then your reply.
    id: "thanks",
    panels: [
      {
        backdrop: "shallows-court-close",
        width: 1,
        ms: 3600,
        cues: [{ at: 700, cue: "blip" }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 3, y: 0, zoom: 1.12 },
          ms: 3000,
        },
        props: [
          {
            // The last of the bubbles, drifting past.
            picture: "shallows-bubble",
            front: true,
            spot: { x: 58, bottom: 44, height: 22 },
            slide: { from: { x: 9, y: 7 }, at: 0, ms: 900 },
            until: 700,
            over: 110,
            // The line is about it: seen with Reduce motion too.
            always: true,
          },
        ],
        actors: wearing(FACE_TO_FACE, {
          tidefin: { mood: "normal", moods: [{ at: 2700, mood: "ashamed" }] },
        }),
        sounds: [
          {
            text: "pip",
            x: 56,
            bottom: 50,
            tilt: 6,
            size: "soft",
            at: 720,
            drift: true,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.marsh.poppedThose",
            left: 4,
            right: 40,
            top: 5,
            at: 1100,
          },
          {
            who: "tidefin",
            line: "story.ch2.marsh.thanks",
            left: 4,
            right: 40,
            top: 17,
            at: 2700,
          },
        ],
      },
    ],
    replies: [
      { id: "anytime", line: "story.ch2.marsh.anytime" },
      { id: "slower", line: "story.ch2.marsh.sayThatSlower" },
    ],
  },
  {
    // Only after "Say that slower."
    id: "no",
    after: "slower",
    panels: [
      {
        backdrop: "shallows-court-close",
        width: 1,
        ms: 1600,
        camera: {
          from: { x: 3, y: 0, zoom: 1.12 },
          to: { x: 3, y: 0, zoom: 1.12 },
          ms: 1000,
        },
        actors: FACE_TO_FACE.map((a) =>
          a.who === "tidefin"
            ? {
                ...a,
                mood: "happy" as const,
                beats: [{ at: 300, pose: "blink" as const }],
              }
            : a,
        ),
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.marsh.no",
            left: 4,
            right: 40,
            top: 12,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    // Panel 9 · wide · eye level · 5 s: one Echo popped, two come of it.
    id: "half-right",
    panels: [
      {
        backdrop: "shallows-marsh",
        width: 1,
        ms: 7400,
        cues: [
          { at: POP_AT, cue: "blip" },
          { at: POP_AT + 60, cue: "chime" },
          { at: 1900, cue: "blip", volume: 0.6 },
          { at: 2250, cue: "blip", volume: 0.6 },
          { at: 4100, cue: "wobble", volume: 0.8 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        props: [
          {
            // The light the Echo leaves runs out over the sand.
            picture: "shallows-ring",
            spot: { x: ECHO_AT.x, bottom: ECHO_AT.bottom - 10, height: 24 },
            at: POP_AT,
            over: 160,
            grow: {
              from: { x: 0.1, y: 0.1 },
              about: { x: ECHO_AT.x, y: 83 },
              at: POP_AT,
              ms: 1300,
            },
            until: 1500,
          },
          {
            // A bubble with the royal seal, come to look: what it says is
            // written, as its orders are; then nobody says anything.
            picture: "well-bubble",
            spot: { x: 53, bottom: 42, height: 57 },
            motion: { kind: "bob", at: 5000 },
            words: {
              line: "story.ch2.marsh.see",
              at: 5100,
              left: 24,
              top: 32,
              width: 52,
              height: 31,
            },
            at: 3800,
            over: 300,
            slide: { from: { x: 6, y: -60 }, at: 3800, ms: 1200 },
          },
        ],
        actors: [
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            moods: [{ at: 3000, mood: "listening" }],
            spot: { x: 16, bottom: ROW.marsh, height: 34 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            moods: [{ at: 1900, mood: "surprised" }],
            has: ORDER_ON_CHEST,
            spot: { x: 29, bottom: ROW.marsh, height: 35 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 2900, mood: "listening" }],
            beats: [{ at: 350, pose: "basic" }],
            spot: { x: 45, bottom: ROW.marsh, height: 33 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            // (Not `inStills`: on Low the two who come are there from the
            // start, and three that become two is no surprise.)
            leaves: { at: POP_AT, ms: 160 },
            spot: { ...ECHO_AT, height: 35 },
          },
          {
            // Up out of the wet sand where the ring passed, and off.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            comes: { at: 1700, ms: 800 },
            turns: [
              { at: 2900, facing: "left" },
              { at: 3500, facing: "right" },
            ],
            begins: { x: -5 },
            legs: [{ at: 3700, ms: 2200, to: { x: 0 }, gait: "walk" }],
            spot: { x: 74, bottom: ROW.marsh, height: 35 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            comes: { at: 2050, ms: 800 },
            turns: [
              { at: 3200, facing: "right" },
              { at: 5100, facing: "right" },
            ],
            begins: { x: -3 },
            legs: [{ at: 4200, ms: 1700, to: { x: 0 }, gait: "walk" }],
            spot: { x: 91, bottom: ROW.marsh, height: 36 },
          },
        ],
        sounds: [
          {
            text: "POP",
            x: 61,
            bottom: 58,
            tilt: 8,
            size: "loud",
            at: POP_AT,
            drift: true,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.marsh.gotOne",
            from: 1,
            left: 16,
            right: 58,
            top: 6,
            at: 1000,
          },
          {
            who: "tidefin",
            line: "story.ch2.marsh.nowTwo",
            from: 1,
            left: 10,
            right: 62,
            top: 22,
            at: 2900,
          },
        ],
      },
    ],
  },
  {
    // Why the king is half right, as far as anybody here can tell.
    id: "left-two",
    panels: [
      {
        backdrop: "shallows-marsh",
        width: 1,
        ms: 4800,
        cues: [{ at: 300, cue: "chime", volume: 0.5 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 4400,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "listening",
            has: ORDER_ON_CHEST,
            spot: { x: 18, bottom: ROW.marsh, height: 35 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 1100, mood: "listening" }],
            spot: { x: 33, bottom: ROW.marsh, height: 33 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            turns: [{ at: 700, facing: "left" }],
            moods: [{ at: 900, mood: "worried" }],
            spot: { x: 50, bottom: ROW.marsh, height: 36 },
          },
          // The two of them, squabbling over who is real.
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            mood: "happy",
            beats: [{ at: 1600, pose: "basic" }],
            spot: { x: 73, bottom: ROW.marsh, height: 34 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            mood: "focus",
            beats: [{ at: 2600, pose: "basic" }],
            spot: { x: 90, bottom: ROW.marsh, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.marsh.leftTwo",
            left: 20,
            right: 34,
            top: 6,
            at: 900,
          },
        ],
      },
    ],
  },
]);
