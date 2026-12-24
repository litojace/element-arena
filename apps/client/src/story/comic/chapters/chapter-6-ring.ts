/**
 * Chapter 6 after "The Old Ring" (T5): panel 9 of docs/story/chapter-6.md
 * on claude/story-design. Pyranda tries standing in it alone; then the stair
 * is open, and Cindrake's own Echo stands on it.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The two who watch from outside the ring, on both pages. */
const CINDRAKE: ComicActor = {
  who: "cindrake",
  pose: "idle",
  facing: "right",
  spot: { x: 14, bottom: 13, height: 38 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  spot: { x: 77, bottom: 13, height: 37 },
};

export const CHAPTER_6_RING: Comic = {
  id: "ch6.ring",
  place: { after: "c6-t5" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.ring.title",
  pages: [
    {
      id: "nine",
      panels: [
        {
          // Panel 9 · medium · high angle · 6 s, down on the ring.
          backdrop: "high-steps-ring",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: -1, zoom: 1.08 },
            to: { x: 0, y: -3, zoom: 1.12 },
            ms: 4200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 46, bottom: 28, height: 28 },
            },
            CINDRAKE,
            YOU,
          ],
          cues: [{ at: 100, cue: "rockWind" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.letMeTry",
              left: 17,
              right: 24,
              top: 3,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.didNine",
              left: 17,
              right: 24,
              top: 28,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // It bolts out of the ring and behind you.
      id: "did-nine",
      panels: [
        {
          backdrop: "high-steps-ring",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: 0, y: -4, zoom: 1.12 },
            ms: 5600,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              turns: [{ at: 900, facing: "left" }],
              mood: "hurt",
              moods: [{ at: 4900, mood: "happy" }],
              begins: { x: -43 },
              legs: [{ at: 150, ms: 700, to: { x: 0 }, gait: "run" }],
              spot: { x: 89, bottom: 28, height: 28 },
            },
            CINDRAKE,
            YOU,
          ],
          cues: [{ at: 150, cue: "pyrandaSqueak" }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.butNine",
              left: 4,
              right: 60,
              top: 10,
              at: 1300,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.isNineBrave",
              left: 70,
              right: 3,
              top: 8,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // An answer that is simply true.
      id: "nine-more",
      panels: [
        {
          backdrop: "high-steps-ring",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 0, y: -2, zoom: 1.14 },
            to: { x: 0, y: -3, zoom: 1.2 },
            ms: 3800,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 1700, mood: "happy" }],
              spot: { x: 34, bottom: 15, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 2100, mood: "happy" }],
              spot: { x: 62, bottom: 15, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.nineMore",
              left: 16,
              right: 40,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The stair is open; somebody big stands across it.
      id: "on-the-stair",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: -3.5, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 4200,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              on: "the stair",
              spot: { x: 25, bottom: 15.3, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "down",
              mood: "happy",
              echo: "dense",
              on: "the stair",
              spot: { x: 45, bottom: 44, height: 34 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              on: "the stair",
              spot: { x: 73, bottom: 15.3, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              on: "the stair",
              spot: { x: 60, bottom: 15.3, height: 36 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind", volume: 0.6 }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.greatHair",
              left: 3,
              right: 62,
              top: 4,
              at: 600,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.yourEcho",
              left: 64,
              right: 3,
              top: 4,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // The stair is open; somebody big stands across it.
      id: "got-the-dive",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: -4, y: -2, zoom: 1.12 },
            ms: 4200,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              on: "the stair",
              spot: { x: 25, bottom: 15.3, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "down",
              mood: "happy",
              echo: "dense",
              beats: [{ at: 1400, pose: "jump" }],
              on: "the stair",
              spot: { x: 45, bottom: 44, height: 34 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              on: "the stair",
              spot: { x: 73, bottom: 15.3, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              on: "the stair",
              spot: { x: 60, bottom: 15.3, height: 36 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind", volume: 0.6 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.gotTheDive",
              left: 58,
              right: 2,
              top: 4,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // It would not miss this for the world.
      id: "you-take-this",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 12, y: -7.5, zoom: 1.26 },
            to: { x: 14, y: -9.5, zoom: 1.3 },
            ms: 3400,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              turns: [{ at: 300, facing: "down" }],
              on: "the stair",
              spot: { x: 24, bottom: 15.3, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              on: "the stair",
              spot: { x: 50, bottom: 15.3, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.youTakeThis",
              left: 22,
              right: 22,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
