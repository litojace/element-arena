/**
 * Chapter 6 before "The Old Ring" (T5): what Lumiwick was like when it came
 * down, and the one warm spot left, which only fits one.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_OLD_RING: Comic = {
  id: "ch6.oldRing",
  place: { before: "c6-t5" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.oldRing.title",
  pages: [
    {
      // The ring where the festival's fire was, empty.
      id: "festival-fire",
      panels: [
        {
          backdrop: "high-steps-ring-waxed",
          width: 1,
          ms: 6000,
          camera: {
            from: { x: 0, y: -4, zoom: 1.16 },
            to: { x: 0, y: 1, zoom: 1.04 },
            ms: 6000,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              turns: [{ at: 4300, facing: "down" }],
              spot: { x: 20, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              moods: [{ at: 4300, mood: "hurt" }],
              spot: { x: 42, bottom: 15, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 80, bottom: 13.5, height: 37 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.festivalFire",
              left: 27,
              right: 14,
              top: 3,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.toldUs",
              left: 27,
              right: 14,
              top: 18,
              at: 2500,
            },
            {
              who: "cindrake",
              line: "story.ch6.steps.itJustDidnt",
              left: 3,
              right: 74,
              top: 14,
              at: 4500,
            },
          ],
        },
      ],
    },
    {
      // Something warm slides over the flags; two who like a glow drift in.
      id: "one-warm-spot",
      panels: [
        {
          backdrop: "high-steps-ring-warm",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 1, zoom: 1.04 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 6400,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 16, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 4700, mood: "hurt" }],
              spot: { x: 87, bottom: 14, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 72, bottom: 13, height: 36 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind", volume: 0.8 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.oneWarmSpot",
              left: 58,
              right: 3,
              top: 3,
              at: 500,
            },
            {
              who: "cindrake",
              line: "story.ch6.steps.onlyFitsOne",
              left: 3,
              right: 56,
              top: 4,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // Two who like a glow drift in; and one who would rather not.
      id: "not-it",
      panels: [
        {
          backdrop: "high-steps-ring-warm",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: -1, zoom: 1.08 },
            to: { x: 3, y: -3, zoom: 1.18 },
            ms: 4400,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 78, bottom: 15, height: 36 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              echo: true,
              comes: { at: 300, ms: 1000 },
              spot: { x: 50, bottom: 41, height: 17 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "right",
              mood: "happy",
              echo: true,
              comes: { at: 900, ms: 1000 },
              spot: { x: 34, bottom: 41, height: 15 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 18, bottom: 14, height: 38 },
            },
          ],
          cues: [
            { at: 500, cue: "copyGiggle", volume: 0.5 },
            { at: 1900, cue: "pyrandaSqueak" },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.notIt",
              left: 58,
              right: 10,
              top: 8,
              at: 1900,
            },
          ],
        },
      ],
    },
  ],
};
