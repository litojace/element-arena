/**
 * Chapter 7, panel 4 of docs/story/chapter-7.md on claude/story-design:
 * after the tussle on the roof, Coilemur's tail reels Voltkit back in.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_ROOF: Comic = {
  id: "ch7.roof",
  place: { after: "c7-t1" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.roof.title",
  pages: [
    {
      // Panel 4 · medium · eye level · 4 s.
      id: "attached",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 4600,
          // "The tail sliding on the roof; rain starting."
          cues: [
            { at: 100, cue: "rain", volume: 0.8 },
            { at: 1500, cue: "tailSlide" },
          ],
          camera: {
            from: { x: -3, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.08 },
            at: 1200,
            ms: 2400,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 20, bottom: 13, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 42, bottom: 14, height: 36 },
            },
            {
              // On its back, pleased, and pulled in by the tail's charge.
              who: "voltkit",
              pose: "idle",
              mood: "dizzy",
              moods: [{ at: 400, mood: "happy" }],
              tilt: 90,
              noShadow: true,
              spot: { x: 49.5, bottom: 14, height: 22 },
              walkIn: { from: 26, at: 1500, ms: 1700, how: "pulled" },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.roof.notMe",
              left: 2,
              right: 50,
              top: 8,
              at: 900,
            },
            {
              who: "voltkit",
              line: "story.ch7.roof.together",
              left: 54,
              right: 3,
              top: 8,
              at: 3200,
            },
            {
              who: "voltkit",
              line: "story.ch7.roof.fast",
              left: 54,
              right: 3,
              top: 26,
              at: 4200,
            },
          ],
        },
      ],
    },
  ],
};
