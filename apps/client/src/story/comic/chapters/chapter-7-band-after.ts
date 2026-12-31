/**
 * Chapter 7 after the side stage: one chord, once, and a promise of the show
 * the chapter ends with.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_BAND_AFTER: Comic = {
  id: "ch7.bandAfter",
  place: { after: "c7-s2" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.bandAfter.title",
  pages: [
    {
      // The lights hold.
      id: "one-chord",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 5200,
          cues: [
            { at: 300, cue: "bandChord" },
            { at: 1300, cue: "band", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 5200,
          },
          actors: [
            {
              who: "amp",
              pose: "idle",
              mood: "happy",
              beats: [{ at: 300, pose: "victory" }],
              spot: { x: 30, bottom: 14, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 50, bottom: 14, height: 34 },
            },
            {
              who: "spike",
              pose: "idle",
              facing: "left",
              mood: "happy",
              beats: [{ at: 2900, pose: "wave" }],
              spot: { x: 70, bottom: 14, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "amp",
              line: "story.ch7.bandAfter.oneChord",
              left: 3,
              right: 50,
              top: 8,
              at: 1500,
            },
            {
              who: "spike",
              line: "story.ch7.bandAfter.onUs",
              left: 52,
              right: 3,
              top: 8,
              at: 3100,
            },
          ],
        },
      ],
    },
  ],
};
