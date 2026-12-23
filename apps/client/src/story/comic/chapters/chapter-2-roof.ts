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
            // Its eye on the bakery wall.
            who: "bosun",
            pose: "idle",
            facing: "right",
            beats: [{ at: 2500, pose: "blink" }],
            spot: { x: 66, bottom: 20, height: 26 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 50, bottom: 21, height: 34 },
          },
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            spot: { x: 34, bottom: 22, height: 26 },
          },
          {
            // Two Echoes in the flotsam in the boat, wherever the panel's
            // shape puts it: their spots are the scene's.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            echo: true,
            noShadow: true,
            layer: "mid",
            spot: { x: 63.2, bottom: 77, height: 13 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            echo: true,
            noShadow: true,
            layer: "mid",
            spot: { x: 67.8, bottom: 76.5, height: 13 },
          },
        ],
        bubbles: [
          {
            who: "barnacle",
            line: "story.ch2.roof.myFleet",
            left: 3,
            right: 60,
            top: 20,
            at: 1300,
          },
          {
            who: "bosun",
            line: "story.ch2.roof.whichWay",
            left: 45,
            right: 6,
            top: 33,
            at: 2700,
          },
        ],
      },
    ],
  },
]);
