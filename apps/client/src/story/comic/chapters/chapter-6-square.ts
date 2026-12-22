/**
 * Chapter 6 after "Embers Home" (T4): panel 8 of docs/story/chapter-6.md on
 * claude/story-design. The first hearth is lit, by tail.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_SQUARE: Comic = {
  id: "ch6.square",
  place: { after: "c6-t4" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.square.title",
  pages: [
    {
      id: "first-hearth",
      panels: [
        {
          // Panel 8 · wide · eye level · 4.5 s, pulling out over the square.
          backdrop: "hearthhollow-first-hearth",
          width: 1,
          ms: 4500,
          camera: {
            from: { x: 0, y: 0, zoom: 1.22 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 4200,
          },
          props: [
            {
              // The last ember, let go of on the doorstep.
              picture: "festival-ember",
              spot: { x: 59, bottom: 25, height: 10 },
              until: 900,
              over: 700,
            },
          ],
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 17, bottom: 20, height: 25 },
            },
            {
              who: "bellows",
              pose: "idle",
              facing: "left",
              mood: "happy",
              begins: { x: 12 },
              legs: [{ at: 900, ms: 1800, to: { x: 0 }, gait: "walk" }],
              spot: { x: 73, bottom: 21, height: 21 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 37, bottom: 12, height: 42 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 56, bottom: 12, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 87, bottom: 13, height: 42 },
            },
            {
              // Off with the news, too fast to stop.
              who: "zip",
              pose: "idle",
              facing: "right",
              noShadow: true,
              begins: { x: -20 },
              legs: [{ at: 1500, ms: 1500, to: { x: 120 }, gait: "run" }],
              leaves: { at: 2900, ms: 200 },
              spot: { x: 0, bottom: 1, height: 22 },
            },
          ],
          sounds: [
            {
              text: "fwoosh",
              x: 15,
              bottom: 52,
              tilt: -6,
              size: "soft",
              at: 500,
              until: 1700,
            },
          ],
          cues: [
            { at: 300, cue: "fireCatch" },
            { at: 1200, cue: "door" },
            { at: 2600, cue: "cheer", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.square.tailCarry",
              left: 14,
              right: 52,
              top: 5,
              at: 1000,
            },
            {
              who: "pyranda",
              line: "quips.pyranda.tailLight",
              left: 50,
              right: 6,
              top: 14,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
