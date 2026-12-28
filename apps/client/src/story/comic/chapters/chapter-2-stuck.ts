/**
 * Chapter 2 before its fifth stage (T5): two Echoes on the marsh path, and
 * the first time Tidefin asks anybody for anything.
 */
import { wearing } from "./wearing";
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor, PictureProp } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** Across the path: one blows bubbles, slowly; one is only smug. */
const IN_THE_WAY: ComicActor[] = [
  {
    who: "glacelle",
    pose: "idle",
    facing: "left",
    echo: true,
    mood: "happy",
    spot: { x: 74, bottom: ROW.marsh, height: 35 },
  },
  {
    who: "tidefin",
    pose: "idle",
    facing: "left",
    echo: true,
    mood: "happy",
    spot: { x: 91, bottom: ROW.marsh, height: 34 },
  },
];
/** YOU and Glacelle on the path: the ones Tidefin says it all to. */
const ON_THE_PATH: ComicActor[] = [
  {
    who: "you",
    pose: "idle",
    facing: "right",
    tag: true,
    spot: { x: 11, bottom: ROW.marsh, height: 33 },
  },
  {
    who: "glacelle",
    pose: "idle",
    facing: "right",
    mood: "focus",
    spot: { x: 25, bottom: ROW.marsh, height: 36 },
  },
];
/** A bubble on its slow way over the path from the one who blew it. */
const blown = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: "shallows-bubble",
  spot: { x, bottom, height },
  at,
  over: 300,
  slide: { from: { x: 69 - x, y: 4 }, at, ms: 3200, asLeg: true },
  grow: {
    from: { x: 0.25, y: 0.25 },
    about: { x, y: 100 - bottom - height / 2 },
    at,
    ms: 1400,
  },
});
/** How the bubble with Tidefin in it drifts up, both as one. */
const DRIFT = { x: -4, y: 6, at: 200, ms: 3600 } as const;

export const CHAPTER_2_STUCK = chapter2("stuck", { before: "c2-t5" }, [
  {
    id: "my-face",
    panels: [
      {
        backdrop: "shallows-marsh",
        width: 1,
        ms: 5800,
        cues: [
          { at: 300, cue: "longBubble", volume: 0.8 },
          { at: 2400, cue: "longBubble", volume: 0.6 },
        ],
        camera: {
          from: { x: -4, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.03 },
          ms: 2400,
        },
        props: [blown(57, 33, 15, 300), blown(63, 24, 12, 2400)],
        actors: [
          ...IN_THE_WAY,
          ...wearing(ON_THE_PATH, { glacelle: { mood: "determined" } }),
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            moods: [{ at: 1100, mood: "listening" }],
            has: ORDER_ON_CHEST,
            spot: { x: 42, bottom: ROW.marsh, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.bubbles.myFace",
            from: 3,
            left: 18,
            right: 40,
            top: 3,
            at: 900,
          },
          {
            who: "glacelle",
            line: "story.ch2.bubbles.learned",
            from: 3,
            left: 24,
            right: 30,
            top: 20,
            at: 3000,
          },
        ],
      },
    ],
  },
  {
    // Faster than its own Echo. Off it goes.
    id: "watch",
    panels: [
      {
        backdrop: "shallows-marsh",
        width: 1,
        ms: 4400,
        cues: [
          { at: 1500, cue: "longBubble", volume: 0.8 },
          { at: 3000, cue: "wetSteps" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.06 },
          ms: 3600,
        },
        props: [blown(57, 24, 22, 1500)],
        actors: [
          ...IN_THE_WAY,
          ...wearing(ON_THE_PATH, { glacelle: { mood: "normal" } }),
          {
            // From where it stood a page ago.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "happy",
            begins: { x: -3 },
            legs: [
              { at: 2900, ms: 200, to: { x: -5 } },
              { at: 3100, ms: 700, to: { x: 0 }, gait: "run" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 45, bottom: ROW.marsh, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.bubbles.watch",
            from: 4,
            left: 6,
            right: 34,
            top: 10,
            at: 400,
          },
        ],
      },
    ],
  },
  {
    // …exactly where it said it would be.
    id: "little-help",
    panels: [
      {
        backdrop: "shallows-marsh",
        width: 1,
        ms: 4200,
        cues: [{ at: 100, cue: "wobble" }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: -3, y: 0, zoom: 1.08 },
          ms: 3800,
        },
        props: [
          {
            picture: "shallows-bubble",
            front: true,
            spot: { x: 56, bottom: 20, height: 52 },
            slide: {
              from: { x: DRIFT.x, y: DRIFT.y },
              at: DRIFT.at,
              ms: DRIFT.ms,
              asLeg: true,
            },
          },
        ],
        actors: [
          ...IN_THE_WAY,
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 1500, mood: "worried" }],
            spot: { x: 14, bottom: ROW.marsh, height: 33 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            beats: [{ at: 1500, pose: "blink" }],
            spot: { x: 28, bottom: ROW.marsh, height: 36 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            turns: [{ at: 1500, facing: "left" }],
            mood: "determined",
            moods: [
              { at: 1500, mood: "surprised" },
              { at: 2000, mood: "ashamed" },
            ],
            gazes: [{ at: 2000, gaze: "left" }],
            has: ORDER_ON_CHEST,
            begins: { x: DRIFT.x, up: -DRIFT.y },
            legs: [{ at: DRIFT.at, ms: DRIFT.ms, to: { x: 0, up: 0 } }],
            floats: 16,
            spot: { x: 56, bottom: 29, height: 32 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.bubbles.littleHelp",
            from: 4,
            left: 34,
            right: 24,
            top: 4,
            at: 2000,
          },
        ],
      },
    ],
  },
]);
