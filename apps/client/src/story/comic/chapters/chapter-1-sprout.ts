/**
 * Chapter 1, panel 7: the Old Columns, before the third stage. Pangrove
 * hasn't noticed that the sprout on its head is a compass.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_SPROUT: Comic = {
  id: "ch1.sprout",
  place: { before: "c1-t3" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.sprout.title",
  pages: [
    {
      id: "pointing",
      panels: [
        {
          // Panel 7 · medium, slightly low · 3.5 s: the camera goes from
          // its face up to the sprout.
          backdrop: "columns",
          width: 1,
          ms: 3500,
          cues: [{ at: 200, cue: "breeze" }],
          camera: {
            from: { x: 0, y: -3, zoom: 1.1 },
            to: { x: 0, y: 3, zoom: 1.16 },
            ms: 1500,
          },
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              mood: "happy",
              // Hard east, whatever it says; it twitches at 2 s.
              crest: { lean: 0.8, tugs: [2000, 2380] },
              spot: { x: 50, bottom: 14, height: 54 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 24, bottom: 17, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.sprout.dontMind",
              left: 3,
              right: 50,
              top: 8,
              at: 500,
            },
            {
              who: "pangrove",
              line: "story.ch1.sprout.probably",
              left: 62,
              right: 3,
              top: 10,
              at: 2500,
            },
          ],
        },
      ],
    },
  ],
};
