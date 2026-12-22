/**
 * Chapter 1, panel 8: the dry well behind Pillarfoot, before the fourth
 * stage. Something small hums at the bottom of it.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_ACORN: Comic = {
  id: "ch1.acorn",
  place: { before: "c1-t4" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.acorn.title",
  pages: [
    {
      id: "one-note",
      panels: [
        {
          // Panel 8 · close, high angle, down the well · 3 s.
          backdrop: "well-dry",
          width: 1,
          ms: 3000,
          cues: [{ at: 1000, cue: "mm", volume: 1.8 }],
          // Close enough that the caption lies inside the shaft, not over
          // its pale rim.
          camera: {
            from: { x: 0, y: 0, zoom: 1.3 },
            to: { x: 0, y: 2, zoom: 1.46 },
            ms: 3000,
          },
          actors: [
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              spot: { x: 50, bottom: 26, height: 26 },
            },
          ],
          // Up past the camera, and gone.
          sounds: [
            {
              text: "mm~",
              x: 55,
              bottom: 48,
              tilt: -6,
              size: "soft",
              at: 1200,
              drift: true,
            },
          ],
          caption: "story.ch1.acorn.oneNote",
          captionAt: 300,
        },
      ],
    },
  ],
};
