/**
 * Chapter 6 after "The Old Ring" (T5): panel 9 of docs/story/chapter-6.md
 * on claude/story-design. Pyranda tries standing in it alone.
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
  spot: { x: 77, bottom: 13.5, height: 37 },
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
            from: { x: 0, y: 1, zoom: 1.08 },
            to: { x: 0, y: -3, zoom: 1.12 },
            ms: 4200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 46, bottom: 19, height: 32 },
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
          ms: 2600,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: 0, y: -4, zoom: 1.12 },
            ms: 2600,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              turns: [{ at: 900, facing: "left" }],
              mood: "hurt",
              begins: { x: -43 },
              legs: [{ at: 150, ms: 700, to: { x: 0 }, gait: "run" }],
              spot: { x: 89, bottom: 20, height: 34 },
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
              top: 22,
              at: 1300,
            },
          ],
        },
      ],
    },
  ],
};
