/** Chapter 2, in the Reed Marsh after T4 (S1's own stop): panel 7a. */
import { fartherBack, ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** Between the front pots and the back ones. */
const BEHIND = 22;
/** What came for Mossloth: two of the Vale's, in the reeds at the back (S1).
 *  They got tired of waiting. */
const CAME_FOR_IT: ComicActor[] = [
  {
    // Its eyes shut: it does this too in its sleep.
    who: "terradon",
    pose: "idle",
    facing: "left",
    mood: "happy",
    echo: true,
    comes: { at: 300, ms: 900 },
    begins: { x: 9 },
    legs: [{ at: 300, ms: 1500, to: { x: 0 }, gait: "walk" }],
    spot: {
      x: 85.5,
      bottom: BEHIND,
      height: fartherBack(33, ROW.marsh, BEHIND),
    },
  },
  {
    who: "wombolder",
    pose: "idle",
    facing: "left",
    echo: true,
    comes: { at: 700, ms: 900 },
    begins: { x: 8 },
    legs: [{ at: 700, ms: 1500, to: { x: 0 }, gait: "walk" }],
    spot: { x: 94, bottom: BEHIND, height: fartherBack(33, ROW.marsh, BEHIND) },
  },
];
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 27, bottom: ROW.marsh, height: 32 },
};
const MOSSLOTH: ComicActor = {
  who: "mossloth",
  pose: "sit",
  facing: "down",
  mood: "happy",
  has: { picture: "shallows-note", x: 13, up: -8, width: 21, tilt: 7 },
  spot: { x: 62, bottom: ROW.marsh, height: 34 },
};

export const CHAPTER_2_REEDS = chapter2("reeds", { after: "c2-t4" }, [
  {
    // A heap of moss, its back to us, and not only a heap.
    id: "snoring",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 4200,
        cues: [
          { at: 100, cue: "reeds" },
          { at: 800, cue: "snore", volume: 0.45 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: -4, y: -6, zoom: 1.2 },
          ms: 3400,
        },
        actors: [
          YOU,
          {
            ...MOSSLOTH,
            facing: "up",
            mood: undefined,
            asleep: true,
            has: undefined,
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            moods: [{ at: 1700, mood: "surprised" }],
            has: ORDER_ON_CHEST,
            spot: { x: 43, bottom: ROW.marsh, height: 34 },
          },
        ],
        sounds: [
          {
            text: "zzz",
            x: 66,
            bottom: 46,
            tilt: 8,
            size: "soft",
            at: 900,
            tinted: true,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.reeds.snoring",
            left: 12,
            right: 50,
            top: 8,
            at: 1700,
          },
        ],
      },
    ],
  },
  {
    // Why anyone would wake it: a note pinned on, in a slow hand.
    id: "the-note",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 5200,
        cues: [
          { at: 100, cue: "reeds" },
          { at: 1500, cue: "snore", volume: 0.35 },
        ],
        camera: {
          from: { x: 0, y: -4, zoom: 1.16 },
          to: { x: 0, y: -1, zoom: 1.1 },
          ms: 2000,
        },
        actors: [
          { ...YOU, mood: "normal", moods: [{ at: 3000, mood: "gentle" }] },
          MOSSLOTH,
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "listening",
            moods: [{ at: 2900, mood: "normal" }],
            has: ORDER_ON_CHEST,
            spot: { x: 43, bottom: ROW.marsh, height: 34 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.reeds.theNote",
            left: 3,
            right: 47,
            top: 6,
            at: 500,
          },
          {
            who: "mossloth",
            line: "quips.mossloth.wakeMe",
            left: 50,
            right: 3,
            top: 27,
            at: 2700,
          },
        ],
      },
    ],
  },
  {
    // Panel 7a · medium · high angle · 4 s: Mossloth, running late.
    id: "things-grow",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 4400,
        cues: [{ at: 100, cue: "reeds" }],
        camera: {
          from: { x: 0, y: -4, zoom: 1.16 },
          to: { x: 0, y: -1, zoom: 1.1 },
          ms: 2000,
        },
        actors: [
          { ...YOU, mood: "worried" },
          MOSSLOTH,
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "worried",
            has: ORDER_ON_CHEST,
            beats: [
              { at: 500, pose: "basic" },
              { at: 1500, pose: "basic" },
            ],
            spot: { x: 43, bottom: ROW.marsh, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.reeds.seedlings",
            left: 6,
            right: 50,
            top: 12,
            at: 900,
          },
          {
            who: "mossloth",
            line: "story.ch2.reeds.thingsGrow",
            left: 52,
            right: 4,
            top: 25,
            at: 2600,
          },
        ],
      },
    ],
  },
  {
    // …and what the note is about, here on its own: S1.
    id: "came-by-itself",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 4400,
        cues: [
          { at: 200, cue: "reeds", volume: 0.8 },
          { at: 2600, cue: "snore", volume: 0.35 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: -6, y: -3, zoom: 1.14 },
          ms: 1800,
        },
        actors: [
          ...CAME_FOR_IT,
          { ...YOU, mood: "normal", moods: [{ at: 1700, mood: "listening" }] },
          MOSSLOTH,
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            moods: [{ at: 1500, mood: "determined" }],
            has: ORDER_ON_CHEST,
            spot: { x: 43, bottom: ROW.marsh, height: 34 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.reeds.collect",
            left: 5,
            right: 26,
            top: 12,
            at: 1700,
          },
        ],
      },
    ],
  },
]);

/** After S1: it did turn up, in its own time. */
export const CHAPTER_2_CAME = chapter2("came", { after: "c2-s1" }, [
  {
    id: "eventually",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 3800,
        cues: [{ at: 100, cue: "reeds" }],
        camera: {
          from: { x: 0, y: -1, zoom: 1.1 },
          to: { x: 0, y: -2, zoom: 1.12 },
          ms: 3600,
        },
        actors: [
          {
            ...YOU,
            mood: "gentle",
            spot: { x: 36, bottom: ROW.marsh, height: 33 },
          },
          {
            ...MOSSLOTH,
            pose: "wave",
            facing: "left",
            mood: "gentle",
            has: undefined,
            holds: [{ at: 2300, pose: "sit" }],
            spot: { x: 58, bottom: ROW.marsh, height: 37 },
          },
        ],
        bubbles: [
          {
            who: "mossloth",
            line: "story.ch2.reeds.tellTerradon",
            left: 40,
            right: 4,
            top: 14,
            at: 600,
          },
        ],
      },
    ],
  },
]);
