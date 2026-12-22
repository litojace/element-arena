/** Chapter 2, in the Reed Marsh after T4 (S1's own stop): panel 7a. */
import { chapter2 } from "./chapter-2";

export const CHAPTER_2_REEDS = chapter2("reeds", { after: "c2-t4" }, [
  {
    // Panel 7a · medium · high angle · 4 s: Mossloth, running late.
    id: "things-grow",
    panels: [
      {
        backdrop: "shallows-seedlings",
        width: 1,
        ms: 4800,
        cues: [
          { at: 100, cue: "reeds" },
          { at: 1700, cue: "snore", volume: 0.35 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.16 },
          to: { x: 0, y: -1, zoom: 1.1 },
          ms: 2000,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            spot: { x: 27, bottom: 17, height: 32 },
          },
          {
            who: "mossloth",
            pose: "sit",
            facing: "down",
            mood: "happy",
            spot: { x: 62, bottom: 11, height: 34 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "focus",
            beats: [
              { at: 500, pose: "basic" },
              { at: 1500, pose: "basic" },
            ],
            spot: { x: 43, bottom: 11, height: 35 },
          },
        ],
        bubbles: [
          {
            who: "mossloth",
            line: "quips.mossloth.wakeMe",
            left: 52,
            right: 4,
            top: 3,
            at: 700,
          },
          {
            who: "tidefin",
            line: "story.ch2.reeds.seedlings",
            left: 6,
            right: 50,
            top: 27,
            at: 2400,
          },
          {
            who: "mossloth",
            line: "story.ch2.reeds.thingsGrow",
            left: 52,
            right: 4,
            top: 38,
            at: 3700,
          },
        ],
      },
    ],
  },
]);
