/**
 * Chapter 1, before its seventh stage (the read-through, P11): the gate of
 * the Coliseum, its guard, and the old knock that opens it.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_KNOCK: Comic = {
  id: "ch1.knock",
  place: { before: "c1-t7" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.knock.title",
  pages: [
    {
      // A hedgehog, a helmet too big for it, and a spear.
      id: "halt",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 5000,
          cues: [{ at: 400, cue: "settle", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: -2, y: 0, zoom: 1.1 },
            ms: 5000,
          },
          actors: [
            {
              who: "prickle",
              pose: "idle",
              mood: "focus",
              moods: [{ at: 1900, mood: "normal" }],
              spot: { x: 62, bottom: 15, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "listening",
              spot: { x: 27, bottom: 15, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 1500, mood: "listening" }],
              facing: "right",
              spot: { x: 13.5, bottom: 15, height: 33 },
            },
          ],
          bubbles: [
            {
              who: "prickle",
              line: "story.ch1.knock.halt",
              left: 3,
              right: 54,
              top: 7,
              at: 500,
            },
            {
              who: "prickle",
              line: "story.ch1.knock.oldKnock",
              left: 56,
              right: 2,
              top: 7,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Two Echoes at the ring already, one on each side of the pillar.
      id: "they-want-in",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: -2, y: 0, zoom: 1.12 },
            to: { x: 6, y: 0, zoom: 1.13 },
            ms: 4000,
          },
          actors: [
            {
              who: "prickle",
              pose: "idle",
              facing: "left",
              spot: { x: 64, bottom: 16, height: 34 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "right",
              echo: true,
              comes: { at: 300, ms: 800 },
              beats: [{ at: 2300, pose: "basic" }],
              spot: { x: 24, bottom: 16, height: 36 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              echo: true,
              comes: { at: 600, ms: 800 },
              beats: [{ at: 2900, pose: "basic" }],
              spot: { x: 50, bottom: 16, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 1300, mood: "determined" }],
              facing: "left",
              spot: { x: 82, bottom: 16, height: 33 },
            },
          ],
          bubbles: [
            {
              who: "prickle",
              line: "story.ch1.knock.turns",
              left: 50,
              right: 4,
              top: 7,
              at: 1100,
            },
          ],
        },
      ],
    },
  ],
};
