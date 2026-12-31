/** Chapter 2, at Driftdock before S2 (its own stop): panel 4a, the fleet. */
import { wearing } from "./wearing";
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";

/** The three under the roof (4a), by the huts: the shot looks up from them. */
const NEAR_THE_ROOF = 21;

/** Bosun, its eye on the bakery wall, and YOU beside the captain: where they
 *  stay for the whole comic, whichever of them a page is about. */
const BY_THE_HUTS: ComicActor[] = [
  {
    who: "bosun",
    pose: "idle",
    facing: "right",
    beats: [{ at: 2500, pose: "blink" }],
    spot: { x: 66, bottom: NEAR_THE_ROOF, height: 26 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "left",
    spot: { x: 50, bottom: NEAR_THE_ROOF, height: 34 },
  },
  {
    who: "barnacle",
    pose: "idle",
    facing: "down",
    spot: { x: 34, bottom: NEAR_THE_ROOF, height: 26 },
  },
];

/** Two Echoes digging in the boat, wherever a panel's shape puts it: their
 *  spots are the scene's. */
const STOWAWAYS: ComicActor[] = (
  [
    [64.3, 79.4, "right", 700],
    [67.8, 79, "left", 1500],
  ] as const
).map(([x, bottom, facing, at]) => ({
  who: "tidefin",
  pose: "idle",
  facing,
  echo: true,
  noShadow: "behind a thing",
  on: "the roof",
  layer: "mid",
  beats: [{ at, pose: "basic" }],
  spot: { x, bottom, height: 13 },
}));

export const CHAPTER_2_ROOF = chapter2("roof", { before: "c2-s2" }, [
  {
    // Panel 4a · medium · low angle · 3.5 s: a boat on the bakery's roof.
    id: "fleet",
    panels: [
      {
        backdrop: "shallows-stowaways",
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
          ...wearing(BY_THE_HUTS, { you: { mood: "listening" } }),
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
        backdrop: "shallows-stowaways",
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
    // S2, as its captain puts it to YOU.
    id: "crew-list",
    panels: [
      {
        backdrop: "shallows-stowaways",
        width: 1,
        ms: 4000,
        camera: {
          from: { x: -11, y: 9, zoom: 1.27 },
          to: { x: -11, y: 8, zoom: 1.25 },
          ms: 4000,
        },
        actors: [
          ...STOWAWAYS,
          ...wearing(BY_THE_HUTS, { you: { mood: "listening" } }),
        ],
        bubbles: [
          {
            who: "barnacle",
            line: "story.ch2.roof.notCrew",
            left: 3,
            right: 60,
            top: 5,
            at: 400,
          },
        ],
      },
    ],
  },
]);

/** After S2: nobody in the boat, and the boat where it was. */
export const CHAPTER_2_ROOF_CLEAR = chapter2("roof-clear", { after: "c2-s2" }, [
  {
    id: "clear",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 6000,
        cues: [
          { at: 300, cue: "gull" },
          { at: 2300, cue: "creak", volume: 0.6 },
        ],
        camera: {
          from: { x: -8, y: 10, zoom: 1.26 },
          to: { x: 0, y: 0, zoom: 1.03 },
          ms: 2400,
        },
        actors: [
          {
            // Looking up at the boat, past its captain: a report. First to
            // speak, so on the left.
            who: "bosun",
            pose: "idle",
            facing: "right",
            beats: [{ at: 2300, pose: "blink" }],
            spot: { x: 18, bottom: ROW.dock, height: 31 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            turns: [{ at: 3400, facing: "right" }],
            moods: [{ at: 1600, mood: "gentle" }],
            spot: { x: 38, bottom: ROW.dock, height: 34 },
          },
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            // Its feet are drawn a touch higher than the others' from the front.
            spot: { x: 57, bottom: ROW.dock - 0.4, height: 32 },
          },
        ],
        bubbles: [
          {
            who: "bosun",
            line: "story.ch2.roof.clear",
            left: 3,
            right: 63,
            top: 5,
            // Once the camera has it: its tail doesn't follow the move.
            at: 1500,
          },
          {
            who: "barnacle",
            line: "story.ch2.roof.ringTheBell",
            // Left of the boat they speak of, which stays in sight.
            left: 34,
            right: 35,
            top: 14,
            at: 3600,
          },
        ],
      },
    ],
  },
]);
