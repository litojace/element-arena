/**
 * Chapter 7, panel 7a of docs/story/chapter-7.md on claude/story-design:
 * the works floor's band, and a chair nobody can account for. Nobody says
 * what it is for.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_BAND: Comic = {
  id: "ch7.band",
  place: { before: "c7-s2" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.band.title",
  pages: [
    {
      // Panel 7a · wide · eye level · 4.5 s.
      id: "sound-check",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 3400,
          // "A guitar, then itself again, a second late."
          cues: [
            { at: 1100, cue: "guitar" },
            { at: 2100, cue: "guitar", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3400,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              beats: [{ at: 300, pose: "wave" }],
              spot: { x: 34, bottom: 18, height: 34 },
            },
            {
              who: "amp",
              pose: "idle",
              beats: [{ at: 1100, pose: "victory" }],
              spot: { x: 66, bottom: 18, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.soundCheck",
              left: 4,
              right: 36,
              top: 8,
              at: 400,
            },
            {
              who: "amp",
              line: "story.ch7.band.eightChairs",
              left: 50,
              right: 4,
              top: 26,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Along the chairs to the empty one, dusted.
      id: "eighth-chair",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 14, y: 0, zoom: 1.42 },
            to: { x: -22, y: 0, zoom: 1.46 },
            ms: 2600,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              facing: "right",
              spot: { x: 49, bottom: 18, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.alwaysEight",
              left: 4,
              right: 34,
              top: 8,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
