/**
 * Chapter 3, panel 4 of docs/story/chapter-3.md on claude/story-design:
 * Teahouse Row in the dark after the first tussle. Nobody can find their
 * own door, and one of the rocks was never a rock.
 */
import type { Comic } from "../comic-types";

/** The rock by the path, and where Shadopus gets up out of it. */
const ROCK = { x: 82, bottom: 6, height: 25 };
const SPROING = 4000;

export const CHAPTER_3_ROW: Comic = {
  id: "ch3.row",
  place: { after: "c3-t1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.row.title",
  pages: [
    {
      id: "wrong-door",
      panels: [
        {
          // Panel 4 · medium, drifting right · eye level · 6 s.
          backdrop: "gardens-row-lamp",
          width: 1,
          ms: 6400,
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -2, y: 0, zoom: 1.05 },
            ms: 4500,
          },
          props: [
            {
              picture: "gardens-rock-ink",
              spot: ROCK,
              until: SPROING,
              over: 120,
            },
            // The stone goes from over it: that was no stone.
            { picture: "gardens-rock", spot: ROCK, until: 3150, over: 800 },
          ],
          puffs: [
            { of: "dust", x: 82, bottom: 8, size: 26, at: SPROING, ms: 700 },
          ],
          actors: [
            {
              who: "duskveil",
              pose: "sit",
              facing: "down",
              emptyHands: true,
              mood: "dizzy",
              moods: [{ at: 300, mood: "happy" }],
              spot: { x: 12, bottom: 7, height: 42 },
            },
            {
              // It knocks, politely, on a hedge.
              who: "ash",
              pose: "idle",
              facing: "left",
              beats: [{ at: 1750, pose: "wave" }],
              spot: { x: 47, bottom: 14, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              beats: [{ at: SPROING + 80, pose: "hurt" }],
              begins: { x: 4 },
              legs: [{ at: SPROING + 80, ms: 420, to: { x: 0 }, leap: 14 }],
              spot: { x: 61, bottom: 14, height: 32 },
            },
            {
              who: "shadopus",
              pose: "idle",
              mood: "happy",
              facing: "down",
              comes: { at: SPROING - 60, ms: 120 },
              rise: { at: SPROING, ms: 320 },
              spot: { x: 82, bottom: 4, height: 32 },
            },
          ],
          sounds: [
            {
              text: "tok tok",
              x: 23,
              bottom: 41,
              tilt: -8,
              size: "soft",
              at: 1800,
              until: 2600,
            },
            {
              text: "sproing",
              x: 67,
              bottom: 44,
              tilt: 7,
              size: "soft",
              at: SPROING,
              until: 4800,
            },
          ],
          cues: [
            { at: 1800, cue: "knockLeaves" },
            { at: SPROING, cue: "wetPop" },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.row.moved",
              left: 2,
              right: 66,
              top: 4,
              at: 600,
            },
            {
              who: "ash",
              line: "story.ch3.row.thisOne",
              left: 37,
              right: 39,
              top: 15,
              at: 2200,
            },
            {
              who: "shadopus",
              line: "quips.shadopus.rock",
              left: 64,
              right: 2,
              top: 14,
              at: 4200,
            },
            {
              who: "shadopus",
              line: "story.ch3.row.game",
              left: 64,
              right: 2,
              top: 24,
              at: 5200,
            },
          ],
        },
      ],
    },
  ],
};
