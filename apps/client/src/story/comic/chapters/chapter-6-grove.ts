/**
 * Chapter 6, on S2's own stop: panel 8a of docs/story/chapter-6.md on
 * claude/story-design. Pyranda counts its chestnuts; Puff looks elsewhere.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_GROVE: Comic = {
  id: "ch6.grove",
  place: { before: "c6-s2" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.grove.title",
  pages: [
    {
      id: "forty-six",
      panels: [
        {
          // Panel 8a · close · eye level · 4 s.
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 4400,
          },
          props: [
            {
              picture: "hearthhollow-chestnuts",
              spot: { x: 24, bottom: 7, height: 21 },
              front: true,
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1700, mood: "hurt" }],
              spot: { x: 50, bottom: 13, height: 44 },
            },
            {
              // Looking anywhere else, a little warm.
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              turns: [{ at: 2900, facing: "left" }],
              spot: { x: 77, bottom: 15, height: 27 },
            },
          ],
          puffs: [
            {
              of: "steam",
              x: 80,
              bottom: 38,
              size: 15,
              at: 1900,
              ms: 1500,
              blow: 30,
            },
          ],
          cues: [{ at: 1500, cue: "nut" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.fortySix",
              left: 6,
              right: 50,
              top: 3,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.square.onlyFortySix",
              left: 14,
              right: 50,
              top: 24,
              at: 1800,
            },
            {
              who: "puff",
              line: "story.ch6.square.roastIt",
              left: 58,
              right: 3,
              top: 20,
              at: 3100,
            },
          ],
        },
      ],
    },
  ],
};
