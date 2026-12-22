/** Chapter 2, at Driftdock after T2 (S2's own stop): panel 4a, the fleet. */
import { chapter2 } from "./chapter-2";

export const CHAPTER_2_ROOF = chapter2("roof", { after: "c2-t2" }, [
  {
    // Panel 4a · medium · low angle · 3.5 s: a boat on the bakery's roof.
    id: "fleet",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 4200,
        cues: [{ at: 700, cue: "creak" }],
        // From the captain up to its one boat.
        camera: {
          from: { x: -9, y: -7, zoom: 1.32 },
          to: { x: -9, y: 7, zoom: 1.32 },
          ms: 2000,
        },
        actors: [
          {
            who: "bosun",
            pose: "idle",
            facing: "left",
            beats: [{ at: 2500, pose: "blink" }],
            spot: { x: 34, bottom: 24, height: 26 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            spot: { x: 50, bottom: 21, height: 34 },
          },
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            spot: { x: 63, bottom: 19, height: 26 },
          },
          {
            // Two Echoes in the flotsam round the boat.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            noShadow: true,
            legs: [{ at: 1500, ms: 1500, to: { x: 2 }, gait: "walk" }],
            spot: { x: 73, bottom: 77, height: 13 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            noShadow: true,
            spot: { x: 81, bottom: 76, height: 13 },
          },
        ],
        bubbles: [
          {
            who: "barnacle",
            line: "story.ch2.roof.myFleet",
            left: 44,
            right: 22,
            top: 34,
            at: 1300,
          },
          {
            who: "bosun",
            line: "story.ch2.roof.whichWay",
            left: 3,
            right: 60,
            top: 20,
            at: 2700,
          },
        ],
      },
    ],
  },
]);
