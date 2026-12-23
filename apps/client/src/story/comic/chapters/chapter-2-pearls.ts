/** Chapter 2 after its first stage (T1): panel 4, Glacelle and the pearls. */
import { chapter2 } from "./chapter-2";

export const CHAPTER_2_PEARLS = chapter2("pearls", { after: "c2-t1" }, [
  {
    // Panel 4 · wide · high angle, coming down to eye level · 6 s.
    id: "land-creature",
    panels: [
      {
        backdrop: "shallows-bakery",
        width: 1,
        ms: 7000,
        cues: [
          { at: 100, cue: "trickle" },
          { at: 2900, cue: "chime" },
          { at: 5900, cue: "wetSteps" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.03 },
          ms: 3000,
        },
        actors: [
          {
            // At the bakery's door, flapping.
            who: "coral",
            pose: "wave",
            facing: "down",
            spot: { x: 88, bottom: 25, height: 19 },
          },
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
            // Dizzy on the wet planks, then up and gone.
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "dizzy",
            moods: [{ at: 1500, mood: "happy" }],
            holds: [{ at: 5400, pose: "idle" }],
            turns: [{ at: 5700, facing: "left" }],
            legs: [{ at: 5800, ms: 1200, to: { x: -60 }, gait: "run" }],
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
            line: "quips.glacelle.summerRumor",
            left: 48,
            right: 2,
            top: 3,
            at: 2700,
          },
          {
            who: "glacelle",
            line: "story.ch2.pearls.stillOut",
            left: 48,
            right: 2,
            top: 14,
            at: 4000,
          },
          {
            who: "tidefin",
            line: "story.ch2.pearls.keepUp",
            left: 4,
            right: 53.5,
            top: 26,
            at: 5800,
          },
        ],
      },
    ],
  },
]);
