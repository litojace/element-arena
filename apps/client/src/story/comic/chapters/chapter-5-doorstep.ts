/**
 * Chapter 5, before its second side stop (S2): panel 10a of
 * docs/story/chapter-5.md on claude/story-design. Trinket has found
 * Halcyra's polishing lens, and wants a show for it. Two pages: a question of
 * its own.
 */
import type { Comic, ComicPanel } from "../comic-types";

const doorstep: ComicPanel = {
  backdrop: "promenade-door-trinket",
  width: 1,
  ms: 4200,
  actors: [
    {
      who: "trinket",
      pose: "idle",
      facing: "right",
      glasses: { pair: "lilac" },
      spot: { x: 40.5, bottom: 15.5, height: 29 },
    },
    {
      who: "halcyra",
      pose: "idle",
      facing: "left",
      spot: { x: 69, bottom: 9, height: 44 },
    },
  ],
  props: [
    { picture: "lens-cushion", spot: { x: 51.5, bottom: 13, height: 12 } },
  ],
};

export const CHAPTER_5_DOORSTEP: Comic = {
  id: "ch5.doorstep",
  place: { before: "c5-s2" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    {
      id: "finders-keepers",
      panels: [
        {
          ...doorstep,
          bubbles: [
            {
              who: "halcyra",
              line: "story.ch5.doorstep.thatsMine",
              left: 54,
              right: 4,
              top: 4,
              at: 400,
            },
            {
              who: "trinket",
              line: "story.ch5.doorstep.findersKeepers",
              left: 10,
              right: 48,
              top: 14,
              at: 1700,
            },
          ],
        },
      ],
    },
    {
      id: "how-many",
      panels: [
        {
          ...doorstep,
          ms: 2600,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: -6, y: 0, zoom: 1.14 },
            ms: 2400,
          },
          bubbles: [
            {
              who: "halcyra",
              line: "story.ch5.doorstep.howMany",
              left: 50,
              right: 6,
              top: 6,
              at: 700,
            },
          ],
        },
      ],
    },
  ],
};
