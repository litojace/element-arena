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
          ms: 4400,
          camera: {
            from: { x: 0, y: -4.5, zoom: 1.16 },
            to: { x: 0, y: 2, zoom: 1.04 },
            ms: 4400,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",

              spot: { x: 20, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",

              spot: { x: 42, bottom: 13, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 80, bottom: 13, height: 37 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.festivalFire",
              left: 24,
              right: 4,
              top: 2,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.toldUs",
              left: 24,
              right: 4,
              top: 17,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // The string: how they kept hold of it.
      id: "held-the-string",
      panels: [
        {
          backdrop: "high-steps-ring-waxed",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: -3, y: -4.5, zoom: 1.16 },
            to: { x: -3, y: -3.5, zoom: 1.14 },
            ms: 3600,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 22, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 700, pose: "victory" }],
              spot: { x: 50, bottom: 13, height: 37 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 80, bottom: 13, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.heldTheString",
              left: 28,
              right: 20,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // What didn't happen this year.
      id: "this-year",
      panels: [
        {
          backdrop: "high-steps-ring-waxed",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 3, y: -2, zoom: 1.16 },
            to: { x: 5, y: -3, zoom: 1.24 },
            ms: 3600,
          },
          actors: [
            {
              who: "cindrake",
              mood: "hurt",
              pose: "idle",
              facing: "right",
              spot: { x: 34, bottom: 14, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 60, bottom: 14, height: 36 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind", volume: 0.7 }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.itJustDidnt",
              left: 18,
              right: 40,
              top: 6,
              at: 600,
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
          ms: 3600,
          camera: {
            from: { x: 0, y: 1, zoom: 1.04 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 3600,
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

              spot: { x: 87, bottom: 13, height: 36 },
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
          ],
        },
      ],
    },
    {
      // What it opens, and the catch.
      id: "only-fits-one",
      panels: [
        {
          backdrop: "high-steps-ring-warm",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 1, y: -3, zoom: 1.12 },
            to: { x: 2, y: -5.5, zoom: 1.18 },
            ms: 3800,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 1200, pose: "skill1" }],
              spot: { x: 26, bottom: 14, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 83, bottom: 14, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 68, bottom: 14, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.onlyFitsOne",
              left: 8,
              right: 46,
              top: 4,
              at: 500,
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
            to: { x: 3, y: -5.5, zoom: 1.18 },
            ms: 4400,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 78, bottom: 14, height: 36 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              echo: true,
              comes: { at: 300, ms: 1000 },
              spot: { x: 50, bottom: 40, height: 21 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "right",
              mood: "happy",
              echo: true,
              comes: { at: 900, ms: 1000 },
              spot: { x: 34, bottom: 40, height: 19 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 18, bottom: 14, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 62, bottom: 14, height: 36 },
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
