/**
 * Chapter 1, panel 7, and the page the read-through put before it (P5): the
 * Old Columns, before the third stage. Pangrove, its twelve holes and who
 * is in them. It hasn't noticed that the sprout on its head is a compass:
 * it leans at the Coliseum on the horizon, and nobody says so.
 */
import type { Comic } from "../comic-types";

/** The Echoes in its holes (scripts/comic-blender/columns/holes.py), in the picture's own
 *  percent: who, x, bottom, height. */
const DUG_UP = [
  ["wombolder", 43.5, 18.6, 17],
  ["terradon", 55.8, 18.4, 17],
  ["pangrove", 34.5, 24.2, 12],
  ["wombolder", 56.5, 24.3, 12],
  ["terradon", 73.7, 19.4, 16],
  ["pangrove", 69, 10.2, 21],
] as const;

export const CHAPTER_1_SPROUT: Comic = {
  id: "ch1.sprout",
  place: { before: "c1-t3" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.sprout.title",
  pages: [
    {
      // Up out of one of its own holes, an Echo in every other.
      id: "twelve-holes",
      panels: [
        {
          backdrop: "columns-dug",
          width: 1,
          ms: 4800,
          cues: [
            { at: 300, cue: "burst", volume: 0.5 },
            { at: 700, cue: "patter", volume: 0.7 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 4800,
          },
          props: [
            { picture: "vale-hole", spot: { x: 51, bottom: 2, height: 17 } },
          ],
          puffs: [
            { of: "dust", x: 51, bottom: 8, size: 26, at: 320, ms: 1800 },
          ],
          actors: [
            ...DUG_UP.map(([who, x, bottom, height], i) => ({
              who,
              pose: "idle" as const,
              mood: "happy" as const,
              echo: true,
              on: "its hole",
              noShadow: "behind a thing" as const,
              layer: "mid" as const,
              comes: { at: 900 + i * 160, ms: 700 },
              spot: { x, bottom, height },
            })),
            {
              who: "pangrove",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 2700, mood: "gentle" }],
              gazes: [{ at: 2700, gaze: "left" }],
              crest: { lean: 0.8 },
              rise: { at: 300, ms: 320 },
              beats: [{ at: 1500, pose: "wave" }],
              on: "its hole",
              spot: { x: 51, bottom: 6, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 900, mood: "listening" }],
              beats: [{ at: 380, pose: "blink" }],
              spot: { x: 14, bottom: 14, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.sprout.hello",
              left: 3,
              right: 51,
              top: 7,
              at: 900,
            },
            {
              who: "pangrove",
              line: "story.ch1.sprout.helpMe",
              left: 56,
              right: 3,
              top: 7,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      id: "pointing",
      panels: [
        {
          // Panel 7 · medium · 3.5 s: its sprout, and past it, small on the
          // horizon, what the sprout is leaning at.
          backdrop: "columns-dug",
          width: 1,
          ms: 3000,
          cues: [{ at: 200, cue: "breeze" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3000,
          },
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              mood: "gentle",
              gaze: "left",
              // Hard east, whatever it says.
              crest: { lean: 0.8, tugs: [1700] },
              spot: { x: 38, bottom: 15, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 16, bottom: 15, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.sprout.dontMind",
              left: 3,
              right: 50,
              top: 7,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The line by itself, so nobody reads past it: closer, the sprout
      // tugging and tugging toward the Coliseum.
      id: "probably",
      panels: [
        {
          backdrop: "columns-dug",
          width: 1,
          ms: 3200,
          camera: {
            from: { x: 6, y: -3.2, zoom: 1.3 },
            to: { x: 5, y: -3.2, zoom: 1.44 },
            ms: 3200,
          },
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              gaze: "up-right",
              moods: [{ at: 1500, mood: "gentle" }],
              gazes: [{ at: 1500 }],
              crest: { lean: 0.8, tugs: [500, 920, 2300, 2720] },
              spot: { x: 38, bottom: 15, height: 46 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.sprout.probably",
              left: 52,
              right: 8,
              top: 7,
              at: 1500,
            },
          ],
        },
      ],
    },
  ],
};
