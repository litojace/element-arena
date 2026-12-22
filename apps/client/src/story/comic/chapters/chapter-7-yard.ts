/**
 * Chapter 7, panel 8 of docs/story/chapter-7.md on claude/story-design:
 * Voltkit had two free minutes, and comes back.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_YARD: Comic = {
  id: "ch7.yard",
  place: { after: "c7-t5" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.yard.title",
  pages: [
    {
      // Panel 8 · wide · eye level · 4.5 s.
      id: "two-minutes",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 4500,
          // "A magnetic clang; then rain."
          cues: [
            { at: 500, cue: "whoosh", volume: 0.7 },
            { at: 1200, cue: "clang" },
            { at: 1500, cue: "rain", volume: 0.8 },
          ],
          shake: { at: 1200, strength: "light" },
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1500, mood: "normal" }],
              spot: { x: 56, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [
                { at: 1200, mood: "dizzy" },
                { at: 1800, mood: "normal" },
              ],
              spot: { x: 68.5, bottom: 14, height: 30 },
              walkIn: { from: 42, at: 350, ms: 850, how: "run" },
            },
          ],
          sounds: [
            {
              text: "THWACK",
              x: 74,
              bottom: 40,
              tilt: -8,
              size: "loud",
              at: 1200,
              until: 2000,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.yard.free",
              left: 40,
              right: 3,
              top: 7,
              at: 1900,
            },
            {
              who: "coilemur",
              line: "story.ch7.yard.likeIt",
              left: 6,
              right: 40,
              top: 24,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Its answer.
      id: "shush",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 2000,
          camera: {
            from: { x: -14, y: 4, zoom: 1.5 },
            to: { x: -15, y: 4, zoom: 1.54 },
            ms: 2000,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 56, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 68.5, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.yard.shush",
              left: 50,
              right: 6,
              top: 10,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
