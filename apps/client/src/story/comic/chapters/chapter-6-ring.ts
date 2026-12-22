/**
 * Chapter 6 after "The Old Ring" (T5): panel 9 of docs/story/chapter-6.md
 * on claude/story-design. Pyranda tries standing in it alone.
 */
import type { Comic } from "../comic-types";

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
          ms: 6000,
          camera: {
            from: { x: 0, y: 3, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.12 },
            ms: 6000,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              // It bolts out of the ring and behind you.
              legs: [{ at: 3600, ms: 700, to: { x: 42 }, gait: "run" }],
              turns: [{ at: 4400, facing: "left" }],
              spot: { x: 46, bottom: 20, height: 34 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 14, bottom: 13, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 77, bottom: 12, height: 40 },
            },
          ],
          cues: [
            { at: 100, cue: "rockWind" },
            { at: 3600, cue: "pyrandaSqueak" },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.letMeTry",
              left: 48,
              right: 5,
              top: 4,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.didNine",
              left: 48,
              right: 5,
              top: 24,
              at: 2400,
            },
            {
              who: "cindrake",
              line: "story.ch6.steps.butNine",
              left: 4,
              right: 60,
              top: 22,
              at: 4800,
            },
          ],
        },
      ],
    },
  ],
};
