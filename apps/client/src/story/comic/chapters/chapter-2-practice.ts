/**
 * Chapter 2 before its Keeper, the way there: the broken road, and what
 * Tidelotl does when it thinks nobody is looking (then chapter-2-idol.ts).
 */
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** Everybody slides over all three gaps, one behind the other, from `from`
 *  on the near end to `to` on the far one. */
const SLIDE = { at: 2700, ms: 1900 } as const;
const sliding = (from: number, to: number, after: number) => ({
  begins: { x: from - to },
  legs: [{ at: SLIDE.at + after, ms: SLIDE.ms, to: { x: 0 } }],
});

/** Where they stop, at its far end. */
const ROAD_END = { tidefin: 66.4, you: 77.4, glacelle: 88.9 } as const;

/** On our stomachs on the wall, from behind. */
const ON_THE_WALL: ComicActor[] = (
  [
    ["tidefin", 27, 40],
    ["you", 50, 37],
    ["glacelle", 73, 41],
  ] as const
).map(([who, x, height]) => ({
  who,
  pose: "idle",
  facing: "up",
  noShadow: "cut off",
  spot: { x, bottom: -13, height },
}));

/** A king and its picture in the water, foot to foot, doing as it does. */
const practicing = (
  height: number,
  bottom: number,
  arms: ComicActor["holds"],
  moods: ComicActor["moods"],
): ComicActor[] => {
  const king: ComicActor = {
    who: "tidelotl",
    pose: "idle",
    facing: "down",
    mood: "focus",
    light: 0.6,
    holds: arms,
    moods,
    noShadow: "in the water",
    spot: { x: 50, bottom, height },
  };
  const inTheWater: ComicActor = {
    ...king,
    echo: true,
    turned: 180,
    on: "the pool",
    spot: { ...king.spot, bottom: bottom - height },
  };
  return [inTheWater, king];
};

export const CHAPTER_2_PRACTICE = chapter2("practice", { before: "c2-t8" }, [
  {
    // Three gaps in the road; one touch, and nobody can stop.
    id: "the-road",
    panels: [
      {
        backdrop: "shallows-road",
        width: 1,
        ms: 5400,
        cues: [
          { at: 200, cue: "lap", volume: 0.7 },
          { at: 1450, cue: "iceCrack" },
          { at: SLIDE.at, cue: "slide" },
        ],
        camera: {
          // (The idol's crown stays under the narrator's words; and nobody
          // is cut while they stand at the near end.)
          from: { x: 4, y: 2.5, zoom: 1.08 },
          to: { x: 1, y: 2.5, zoom: 1.08 },
          ms: 5000,
        },
        actors: [
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            mood: "determined",
            moods: [{ at: 2300, mood: "happy" }],
            beats: [{ at: 1000, pose: "skill1" }],
            ...sliding(28.3, ROAD_END.glacelle, 0),
            spot: { x: ROAD_END.glacelle, bottom: ROW.road, height: 34 },
          },
          {
            // Round once, on the way.
            who: "you",
            pose: "idle",
            facing: "right",
            turns: [
              { at: SLIDE.at + 700, facing: "down" },
              { at: SLIDE.at + 950, facing: "left" },
              { at: SLIDE.at + 1200, facing: "up" },
              { at: SLIDE.at + 1450, facing: "right" },
            ],
            moods: [{ at: 3000, mood: "surprised" }],
            ...sliding(19.4, ROAD_END.you, 200),
            spot: { x: ROAD_END.you, bottom: ROW.road, height: 31 },
          },
          {
            // It meant to do that.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "normal",
            moods: [{ at: SLIDE.at + 400, mood: "happy" }],
            has: ORDER_ON_CHEST,
            ...sliding(10.8, ROAD_END.tidefin, 400),
            spot: { x: ROAD_END.tidefin, bottom: ROW.road, height: 33 },
          },
        ],
        sounds: [
          {
            text: "krik",
            x: 39,
            bottom: 32,
            tilt: -6,
            size: "soft",
            at: 1500,
            // (Gone before anybody slides by.)
            until: SLIDE.at,
          },
        ],
        caption: "story.ch2.practice.iceRoad",
        captionAt: 1800,
      },
    ],
  },
  {
    // Down there, very small, on its toes. No words.
    id: "far-below",
    panels: [
      {
        backdrop: "shallows-below",
        width: 1,
        ms: 3800,
        cues: [{ at: 900, cue: "drip", volume: 0.6 }],
        camera: {
          from: { x: 0, y: -4, zoom: 1.1 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 2400,
        },
        actors: [
          ...practicing(
            15,
            73,
            [
              { at: 900, pose: "victory" },
              { at: 1900, pose: "idle" },
              { at: 2700, pose: "victory" },
            ],
            [],
          ),
          ...ON_THE_WALL,
        ],
      },
    ],
  },
  {
    // …and near enough to hear it.
    id: "deeper",
    panels: [
      {
        backdrop: "shallows-below-close",
        width: 1,
        ms: 5200,
        cues: [
          { at: 500, cue: "blip", volume: 0.5 },
          { at: 2000, cue: "blip", volume: 0.5 },
          { at: 3400, cue: "blip", volume: 0.7 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 4600,
        },
        actors: practicing(
          42,
          40,
          [
            { at: 400, pose: "victory" },
            { at: 1200, pose: "idle" },
            { at: 1900, pose: "victory" },
            { at: 2700, pose: "idle" },
            { at: 3400, pose: "victory" },
          ],
          [
            { at: 1200, mood: "worried" },
            { at: 1900, mood: "focus" },
          ],
        ),
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.practice.halt",
            from: 1,
            left: 3,
            right: 62,
            top: 12,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    // Three faces over the wall, trying.
    id: "nobody-laugh",
    panels: [
      {
        backdrop: "shallows-rim",
        width: 1,
        ms: 4600,
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.06 },
          ms: 4000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "down",
            mood: "listening",
            gaze: "down",
            moods: [{ at: 2600, mood: "happy" }],
            noShadow: "behind a thing",
            spot: { x: 24, bottom: 7, height: 62 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "down",
            tag: false,
            mood: "listening",
            gaze: "down",
            moods: [{ at: 1400, mood: "happy" }],
            gazes: [{ at: 1400 }],
            noShadow: "behind a thing",
            spot: { x: 50, bottom: 7, height: 57 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "down",
            gaze: "down",
            moods: [{ at: 2300, mood: "determined" }],
            gazes: [{ at: 2300, gaze: "left" }],
            beats: [{ at: 3300, pose: "blink" }],
            noShadow: "behind a thing",
            spot: { x: 76, bottom: 7, height: 62 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.practice.itsPracticing",
            left: 4,
            right: 56,
            top: 7,
            at: 500,
          },
          {
            who: "glacelle",
            line: "story.ch2.practice.nobodyLaugh",
            left: 58,
            right: 4,
            top: 7,
            at: 2300,
          },
        ],
      },
    ],
  },
]);
