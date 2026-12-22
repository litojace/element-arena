/**
 * Chapter 7, panel 9 of docs/story/chapter-7.md on claude/story-design:
 * under the Ring, after two Captains fell at once, Coilemur sees it.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_BEAT: Comic = {
  id: "ch7.beat",
  place: { after: "c7-t6" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.beat.title",
  pages: [
    {
      // Panel 9 · medium · eye level · 4 s.
      id: "a-beat",
      panels: [
        {
          backdrop: "ring-lower",
          width: 1,
          ms: 4000,
          cues: [
            { at: 200, cue: "lever" },
            { at: 900, cue: "grumble", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 1, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 4000,
          },
          actors: [
            {
              // Back to back, breathing hard.
              who: "you",
              pose: "idle",
              tag: true,
              facing: "left",
              spot: { x: 38, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              mood: "happy",
              spot: { x: 68, bottom: 14, height: 30 },
            },
            {
              who: "coilemur",
              pose: "idle",
              mood: "focus",
              spot: { x: 53, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.beat.orNotAtAll",
              left: 18,
              right: 18,
              top: 7,
              at: 900,
            },
            {
              who: "coilemur",
              line: "story.ch7.beat.notAWinner",
              left: 18,
              right: 18,
              top: 26,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
