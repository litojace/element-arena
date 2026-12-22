/**
 * Chapter 3, panel 6a of docs/story/chapter-3.md on claude/story-design,
 * the other side road's stop: on the Lantern Workshop's white wall, a
 * shadow in your own shape waves. You haven't moved.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_3_WORKSHOP: Comic = {
  id: "ch3.workshop",
  place: { before: "c3-s2" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.workshop.title",
  pages: [
    {
      id: "left-behind",
      panels: [
        {
          // Panel 6a · medium · eye level · 3.5 s.
          backdrop: "gardens-workshop",
          width: 1,
          ms: 3900,
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "down",
              silhouette: true,
              noShadow: true,
              holds: [{ at: 600, pose: "wave" }],
              spot: { x: 24, bottom: 26.5, height: 47 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              turns: [
                { at: 900, facing: "right" },
                { at: 2000, facing: "left" },
              ],
              spot: { x: 49, bottom: 8, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 74, bottom: 14, height: 45 },
            },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.workshop.yours",
              left: 33,
              right: 31,
              top: 5,
              at: 1200,
            },
            {
              who: "shadopus",
              line: "story.ch3.workshop.goodSide",
              left: 33,
              right: 31,
              top: 22,
              at: 2400,
            },
          ],
        },
      ],
    },
  ],
};
