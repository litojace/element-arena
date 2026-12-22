/**
 * Chapter 3, panel 5a of docs/story/chapter-3.md on claude/story-design,
 * the side road's own stop: the lamplighter in a doorway, its lantern out,
 * not moving at all.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_3_WICK: Comic = {
  id: "ch3.wick",
  place: { before: "c3-s1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.wick.title",
  pages: [
    {
      id: "lamplighter",
      panels: [
        {
          // Panel 5a · medium · eye level · 3.5 s.
          backdrop: "gardens-doorway",
          width: 1,
          ms: 3900,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 2, zoom: 1.14 },
            ms: 3000,
          },
          actors: [
            {
              who: "wick",
              pose: "idle",
              facing: "down",
              spot: { x: 50, bottom: 16.5, height: 46 },
            },
            {
              // Holding on to its side.
              who: "glim",
              pose: "idle",
              facing: "left",
              spot: { x: 57.5, bottom: 14.5, height: 27 },
            },
          ],
          cues: [{ at: 3200, cue: "swallow" }],
          bubbles: [
            {
              who: "wick",
              line: "story.ch3.wick.scared",
              left: 12,
              right: 54,
              top: 5,
              at: 800,
            },
            {
              who: "wick",
              line: "story.ch3.wick.why",
              left: 12,
              right: 54,
              top: 23,
              at: 2200,
            },
          ],
        },
      ],
    },
  ],
};
