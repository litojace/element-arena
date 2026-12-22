/**
 * Chapter 6, on S1's own stop: panel 7a of docs/story/chapter-6.md on
 * claude/story-design. Granny Maple, and a year of wishes nobody has sent up.
 */
import type { Comic } from "../comic-types";

/** The chair and its near side are two pictures, so she sits in between. */
const CHAIR = { x: 42, bottom: 6.5, height: 45 };

export const CHAPTER_6_WISHES: Comic = {
  id: "ch6.wishes",
  place: { before: "c6-s1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.wishes.title",
  pages: [
    {
      id: "granny-maple",
      panels: [
        {
          // Panel 7a · medium · eye level · 4 s.
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 2, y: -3, zoom: 1.12 },
            ms: 4000,
          },
          props: [
            { picture: "wish-wall-chair", spot: CHAIR },
            { picture: "wish-wall-chair-near", spot: CHAIR, front: true },
          ],
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "left",
              mood: "happy",
              noShadow: true,
              spot: { x: 42, bottom: 25.6, height: 29 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 17, bottom: 13, height: 42 },
            },
          ],
          cues: [
            { at: 100, cue: "chair" },
            { at: 2600, cue: "chair", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.nobodyToCarry",
              left: 33,
              right: 3,
              top: 3,
              at: 400,
            },
            {
              who: "maple",
              line: "story.ch6.wall.moveGently",
              left: 33,
              right: 3,
              top: 28,
              at: 2000,
            },
          ],
        },
      ],
    },
  ],
};
