/**
 * Chapter 2's opening comic, before its first stage (T1): panels 1 to 3b
 * of docs/story/chapter-2.md on claude/story-design (section 10,
 * "Opening", with their drawing and motion notes).
 */
import type { Comic, ThingInHand } from "../comic-types";

/** The royal order from Pillarfoot's well, damp, under your arm. */
const ORDER_UNDER_ARM: ThingInHand = {
  picture: "shallows-order",
  x: 17,
  up: -6,
  width: 40,
  tilt: -10,
  tucked: true,
};

export const CHAPTER_2_OPENING: Comic = {
  id: "ch2.opening",
  place: { before: "c2-t1" },
  element: "water",
  kicker: "story.ch2.kicker",
  title: "story.ch2.title",
  pages: [
    {
      // Panel 1 · establishing · eye level, from the ladder's top · 7.5 s.
      id: "flats",
      panels: [
        {
          backdrop: "shallows-wide",
          width: 1,
          ms: 7500,
          cues: [
            { at: 200, cue: "gull" },
            { at: 1100, cue: "drip" },
            { at: 2900, cue: "wobble" },
          ],
          // From the Wreck across the Flats to Driftdock; the ladder's
          // head, nearest, slides most.
          camera: {
            from: { x: 5, y: 0, zoom: 1.11 },
            to: { x: -5, y: 0, zoom: 1.11 },
            ms: 3000,
          },
          actors: [
            {
              // It turns to watch the bubble go by, and blinks at it.
              who: "you",
              pose: "idle",
              facing: "right",
              turns: [{ at: 3400, facing: "left" }],
              beats: [{ at: 3600, pose: "blink" }],
              tag: true,
              has: ORDER_UNDER_ARM,
              spot: { x: 47, bottom: 15, height: 30 },
            },
            {
              // Past the boats on the roofs, across in front of you.
              who: "barnacleAdrift",
              pose: "sit",
              facing: "down",
              begins: { x: 90 },
              legs: [
                { at: 1500, ms: 3100, to: { x: 3 } },
                { at: 4600, ms: 2900, to: { x: 0 } },
              ],
              spot: { x: 24, bottom: 22, height: 30 },
              noShadow: true,
            },
          ],
          bubbles: [
            {
              who: "barnacleAdrift",
              line: "story.ch2.opening.holdOn",
              left: 4,
              right: 46,
              top: 25,
              at: 4300,
            },
            {
              who: "barnacleAdrift",
              line: "story.ch2.opening.teaTime",
              left: 4,
              right: 46,
              top: 38,
              at: 5700,
            },
          ],
          caption: "story.ch2.opening.place",
          captionAt: 1400,
        },
      ],
    },
  ],
};
