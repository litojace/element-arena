/** Chapter 2 after its first stage (T1): panel 4, Glacelle and the pearls. */
import { onSandPastDock, ROW } from "../backdrops/shallows-ground";
import type { PictureProp } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** On the sand past the boardwalk's end, where the Echoes play. */
const SAND = 20;
/** What they play with. */
const PEARLS: PictureProp = {
  picture: "shallows-pearls",
  spot: { x: 88, bottom: SAND + 2, height: 11 },
};

export const CHAPTER_2_PEARLS = chapter2("pearls", { after: "c2-t1" }, [
  {
    // Panel 4 · wide · high angle, coming down to eye level · 6 s.
    id: "land-creature",
    panels: [
      {
        backdrop: "shallows-bakery",
        width: 1,
        ms: 5400,
        cues: [
          { at: 100, cue: "trickle" },
          { at: 2900, cue: "chime" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.03 },
          ms: 3000,
        },
        actors: [
          {
            // Behind the sill on its toes, eyes and smile over the buns.
            who: "snowball",
            pose: "idle",
            facing: "down",
            begins: { up: -32 },
            legs: [{ at: 5000, ms: 500, to: { up: 0 } }],
            on: "the bakery's step",
            noShadow: "behind a thing",
            spot: { x: 11, bottom: ROW.dock + 6.5, height: 26 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            moods: [{ at: 3000, mood: "gentle" }],
            begins: { x: 9, up: 46 },
            legs: [{ at: 0, ms: 3000, to: { x: 0, up: 0 } }],
            spot: { x: 70, bottom: ROW.dock, height: 40 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            mood: "gentle",
            moods: [{ at: 3000, mood: "listening" }],
            gazes: [{ at: 3000, gaze: "right" }],
            beats: [{ at: 500, pose: "blink" }],
            spot: { x: 52, bottom: ROW.dock, height: 33 },
          },
          {
            // Dizzy on the wet planks, the order still in hand.
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "dizzy",
            moods: [
              { at: 1500, mood: "normal" },
              { at: 3300, mood: "ashamed" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 34, bottom: ROW.dock, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.pearls.landCreature",
            left: 4,
            right: 53.5,
            top: 3,
            at: 700,
          },
          {
            who: "glacelle",
            line: "story.ch2.pearls.hello",
            left: 38,
            right: 2,
            top: 14,
            at: 3000,
          },
        ],
      },
    ],
  },
  {
    // Before anybody goes near them: what an Echo is. One proves it, with
    // what Tidefin said a page ago.
    id: "echoes",
    panels: [
      {
        backdrop: "shallows-dock-end",
        width: 1,
        ms: 6000,
        cues: [{ at: 3000, cue: "chime", volume: 0.6 }],
        camera: {
          from: { x: -4, y: -2, zoom: 1.1 },
          to: { x: -7, y: -3, zoom: 1.15 },
          ms: 4000,
        },
        props: [PEARLS],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            mood: "happy",
            turns: [{ at: 2500, facing: "left" }],
            beats: [{ at: 700, pose: "basic" }],
            spot: { x: 77, bottom: SAND, height: onSandPastDock(36, SAND) },
          },
          {
            who: "mossloth",
            pose: "idle",
            facing: "left",
            echo: true,
            mood: "happy",
            spot: { x: 95, bottom: SAND, height: onSandPastDock(33, SAND) },
          },
          {
            // Who it is telling.
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 600, mood: "listening" }],
            spot: { x: 21, bottom: ROW.dock, height: 33 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            spot: { x: 36, bottom: ROW.dock, height: 36 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            moods: [
              { at: 3000, mood: "surprised" },
              { at: 4400, mood: "determined" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 52, bottom: ROW.dock, height: 36 },
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.pearls.echoes",
            left: 18,
            right: 48,
            top: 4,
            at: 500,
          },
          {
            who: "tidefin",
            line: "story.ch2.pearls.landCreature",
            from: 0,
            left: 62,
            right: 4,
            top: 10,
            at: 2900,
          },
        ],
      },
    ],
  },
  {
    // …and whose line that was. A page of its own: the copy comes first.
    id: "my-line",
    panels: [
      {
        backdrop: "shallows-dock-end",
        width: 1,
        ms: 3600,
        cues: [{ at: 300, cue: "wetSteps", volume: 0.5 }],
        camera: {
          from: { x: -10, y: -4, zoom: 1.3 },
          to: { x: -12, y: -4, zoom: 1.42 },
          ms: 2600,
        },
        props: [PEARLS],
        actors: [
          {
            // Pleased with itself.
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            mood: "happy",
            beats: [{ at: 1900, pose: "basic" }],
            spot: { x: 77, bottom: SAND, height: onSandPastDock(36, SAND) },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "determined",
            legs: [{ at: 200, ms: 500, to: { x: 0 }, gait: "run" }],
            begins: { x: -4 },
            has: ORDER_ON_CHEST,
            // (Short of the post at the dock's corner: it is nearer to us.)
            spot: { x: 52, bottom: ROW.dock, height: 36 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.pearls.myLine",
            from: 1,
            voice: "shout",
            left: 32,
            right: 36,
            top: 8,
            at: 700,
          },
        ],
      },
    ],
  },
  {
    // Along at the boardwalk's end: whose pearls, and who has them.
    id: "marbles",
    panels: [
      {
        backdrop: "shallows-dock-end",
        width: 1,
        ms: 7600,
        cues: [
          { at: 900, cue: "blip", volume: 0.5 },
          { at: 2300, cue: "blip", volume: 0.5 },
          { at: 6100, cue: "wetSteps" },
        ],
        camera: {
          from: { x: -3, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 2600,
        },
        props: [
          PEARLS,
          // Two on the roll, one each way, and one to be shot next.
          {
            picture: "shallows-pearl",
            spot: { x: 90.5, bottom: SAND - 2.5, height: 4.6 },
            slide: { from: { x: -9, y: 0 }, at: 500, ms: 1100, asLeg: true },
          },
          {
            picture: "shallows-pearl",
            spot: { x: 82, bottom: SAND - 4.5, height: 5 },
            slide: { from: { x: 9, y: 0 }, at: 1900, ms: 1100, asLeg: true },
          },
          {
            picture: "shallows-pearl",
            spot: { x: 86, bottom: SAND - 5.5, height: 5 },
          },
        ],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            mood: "happy",
            beats: [{ at: 400, pose: "basic" }],
            spot: { x: 81, bottom: SAND, height: onSandPastDock(35, SAND) },
          },
          {
            who: "mossloth",
            pose: "idle",
            facing: "left",
            echo: true,
            mood: "happy",
            beats: [{ at: 1800, pose: "basic" }],
            spot: { x: 94.5, bottom: SAND, height: onSandPastDock(33, SAND) },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            turns: [{ at: 3900, facing: "left" }],
            moods: [{ at: 4000, mood: "worried" }],
            // (Left of the dock's middle, so its words stay off Tidefin's head
            // on a panel 844 px wide.)
            spot: { x: 37, bottom: ROW.dock, height: 35 },
          },
          {
            // Between you: one hop, flapping, then its feet are down to talk
            // (a hop under its bubble lifts its face into the tail).
            who: "coral",
            pose: "wave",
            holds: [{ at: 700, pose: "idle" }],
            facing: "down",
            spot: { x: 28, bottom: ROW.dock, height: 22 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 900, mood: "listening" }],
            spot: { x: 11, bottom: ROW.dock, height: 33 },
          },
          {
            // Still at the dock's edge, clear of what the others say, and off
            // it before anyone else, straight for the pearls.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "determined",
            moods: [{ at: 6500, mood: "happy" }],
            // (Up on the row, short of the post at the dock's corner.)
            begins: { x: -17, up: ROW.dock - 5 },
            legs: [
              { at: 6100, ms: 360, to: { x: -7, up: 0 }, leap: 6 },
              { at: 6460, ms: 260, to: { x: 0 }, gait: "run" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 69, bottom: 5, height: onSandPastDock(33, 5) },
          },
        ],
        bubbles: [
          {
            who: "coral",
            line: "story.ch2.pearls.marbles",
            left: 9,
            right: 53,
            top: 3,
            at: 700,
          },
          {
            who: "glacelle",
            line: "story.ch2.pearls.stillOut",
            left: 24,
            right: 52,
            top: 6,
            at: 4000,
          },
          {
            who: "tidefin",
            line: "story.ch2.pearls.keepUp",
            from: 5,
            left: 52,
            right: 4,
            top: 27,
            at: 6700,
          },
        ],
      },
    ],
  },
]);
