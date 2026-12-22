/** Chapter 2, at Driftdock after T2 (S2's own stop): panel 4a, the fleet. */
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";

/** Two Echoes digging in the boat, wherever a panel's shape puts it: their
 *  spots are the scene's. */
const STOWAWAYS: ComicActor[] = (
  [
    [63.2, 77, "right", 700],
    [67.8, 76.5, "left", 1500],
  ] as const
).map(([x, bottom, facing, at]) => ({
  who: "tidefin",
  pose: "idle",
  facing,
  echo: true,
  noShadow: true,
  layer: "mid",
  beats: [{ at, pose: "basic" }],
  spot: { x, bottom, height: 13 },
}));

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
          ...STOWAWAYS,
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
  {
    // Up there a moment longer, no words: somebody else's hands are in it.
    id: "stowaways",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 3000,
        cues: [
          { at: 200, cue: "creak" },
          { at: 1500, cue: "creak", volume: 0.6 },
        ],
        camera: {
          from: { x: -51, y: 54, zoom: 2.1 },
          to: { x: -51, y: 54, zoom: 2.1 },
          ms: 1000,
        },
        actors: STOWAWAYS,
      },
    ],
  },
  {
    // S2, as its captain puts it.
    id: "crew-list",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 5600,
        camera: {
          from: { x: -11, y: 13, zoom: 1.36 },
          to: { x: -11, y: 11, zoom: 1.34 },
          ms: 4000,
        },
        actors: [
          ...STOWAWAYS,
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            spot: { x: 42, bottom: 24, height: 26 },
          },
        ],
        bubbles: [
          {
            who: "barnacle",
            line: "story.ch2.roof.notOnTheList",
            left: 3,
            right: 39,
            top: 5,
            at: 400,
          },
          {
            who: "barnacle",
            line: "story.ch2.roof.ringTheBell",
            left: 3,
            right: 39,
            top: 24,
            at: 3000,
          },
        ],
      },
    ],
  },
]);
