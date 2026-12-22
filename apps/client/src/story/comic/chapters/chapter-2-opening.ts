/**
 * Chapter 2's opening comic, before its first stage (T1): panels 1 to 3b
 * of docs/story/chapter-2.md on claude/story-design (section 10,
 * "Opening", with their drawing and motion notes).
 */
import type { Comic } from "../comic-types";

export const CHAPTER_2_OPENING: Comic = {
  id: "ch2.opening",
  place: { before: "c2-t1" },
  element: "water",
  kicker: "story.ch2.kicker",
  title: "story.ch2.title",
  pages: [
    {
      // Panel 1 · establishing · eye level, from the ladder's top · 6 s.
      id: "flats",
      panels: [
        {
          backdrop: "shallows-wide",
          width: 1,
          ms: 6000,
          // From the Wreck across the Flats to Driftdock; the ladder's
          // head, nearest, slides most.
          camera: {
            from: { x: 4, y: 0, zoom: 1.09 },
            to: { x: -4, y: 0, zoom: 1.09 },
            ms: 3000,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 36, bottom: 15, height: 30 },
            },
          ],
          caption: "story.ch2.opening.place",
          captionAt: 1400,
        },
      ],
    },
  ],
};
