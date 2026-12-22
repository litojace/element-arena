/** Chapter 2 after its first stage (T1): panel 4, Glacelle and the pearls. */
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** On the sand past the boardwalk's end, where the Echoes play. */
const SAND = 22;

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
            // Behind the sill, after a bun.
            who: "snowball",
            pose: "idle",
            facing: "down",
            begins: { up: -26 },
            legs: [{ at: 5000, ms: 500, to: { up: 0 } }],
            noShadow: true,
            spot: { x: 11, bottom: 12, height: 26 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            begins: { x: 9, up: 46 },
            legs: [{ at: 0, ms: 3000, to: { x: 0, up: 0 } }],
            spot: { x: 70, bottom: 13, height: 40 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            beats: [{ at: 500, pose: "blink" }],
            spot: { x: 52, bottom: 14, height: 33 },
          },
          {
            // Dizzy on the wet planks, the order still in hand.
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "dizzy",
            moods: [{ at: 1500, mood: "happy" }],
            has: ORDER_ON_CHEST,
            spot: { x: 34, bottom: 10, height: 35 },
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
            top: 21,
            at: 3000,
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
          {
            picture: "shallows-pearls",
            spot: { x: 88, bottom: SAND + 4, height: 9 },
          },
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
            spot: { x: 81, bottom: SAND, height: 25 },
          },
          {
            who: "mossloth",
            pose: "idle",
            facing: "left",
            echo: true,
            mood: "happy",
            beats: [{ at: 1800, pose: "basic" }],
            spot: { x: 94.5, bottom: SAND, height: 24 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            turns: [{ at: 3900, facing: "left" }],
            spot: { x: 33, bottom: 16, height: 35 },
          },
          {
            // At the end of the boardwalk, flapping.
            who: "coral",
            pose: "wave",
            facing: "down",
            spot: { x: 47, bottom: 15, height: 22 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            spot: { x: 12, bottom: 15, height: 33 },
          },
          {
            // Off the end before anyone else and out over the sand, straight
            // for the pearls.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "focus",
            moods: [{ at: 6500, mood: "happy" }],
            begins: { x: -47, up: 8 },
            legs: [
              { at: 5400, ms: 700, to: { x: -14 }, gait: "run" },
              { at: 6100, ms: 320, to: { x: -7, up: 0 }, leap: 5 },
              { at: 6420, ms: 260, to: { x: 0 }, gait: "run" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 69, bottom: 5, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "coral",
            line: "story.ch2.pearls.marbles",
            left: 12,
            right: 4,
            top: 3,
            at: 700,
          },
          {
            who: "glacelle",
            line: "story.ch2.pearls.stillOut",
            left: 3,
            right: 61,
            top: 21,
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
