/**
 * The side road's own stop (docs/story/chapter-3.md, panel 5a, on
 * claude/story-design): the lamplighter in a doorway, its lantern out, not
 * moving at all; what a lit window draws at night; and, its window guarded,
 * the lantern catching.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_3_WICK: Comic = {
  id: "ch3.wick",
  place: { before: "c3-s1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.wick.title",
  pages: [
    {
      id: "lamplighter",
      panels: [
        {
          // Panel 5a · medium · eye level · 3.5 s.
          backdrop: "gardens-doorway",
          width: 1,
          ms: 3900,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 3000,
          },
          actors: [
            {
              who: "wick",
              pose: "idle",
              facing: "down",
              on: "the doorstep",
              spot: { x: 50, bottom: 22.4, height: 41 },
            },
            {
              // Holding on to its side.
              who: "glim",
              pose: "idle",
              facing: "left",
              on: "the doorstep",
              spot: { x: 57, bottom: 22.4, height: 24 },
            },
            // (Where you stand when it catches, in CHAPTER_3_WICK_LIT.)
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 33, bottom: 14, height: 38 },
            },
          ],
          cues: [{ at: 3200, cue: "swallow" }],
          bubbles: [
            {
              who: "wick",
              line: "story.ch3.wick.scared",
              left: 26,
              right: 50,
              top: 2,
              at: 800,
            },
            {
              who: "wick",
              line: "story.ch3.wick.why",
              left: 42,
              right: 34,
              top: 20,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // Wide · eye level: one window, and what it draws.
      id: "lit-window",
      panels: [
        {
          backdrop: "gardens-row-window",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: -1, zoom: 1.07 },
            ms: 4200,
          },
          actors: [
            {
              who: "duskveil",
              pose: "walk",
              facing: "right",
              echo: "dense",
              noShadow: "an Echo",
              begins: { x: -14 },
              legs: [{ at: 1200, ms: 3000, to: { x: 0 } }],
              spot: { x: 60, bottom: 22, height: 21 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              echo: "dense",
              noShadow: "an Echo",
              begins: { x: 12 },
              legs: [{ at: 1500, ms: 3000, to: { x: 0 } }],
              spot: { x: 74, bottom: 22, height: 20 },
            },
            {
              who: "mystowl",
              pose: "idle",
              facing: "left",
              echo: "dense",
              noShadow: "an Echo",
              begins: { x: 9, up: 4 },
              legs: [{ at: 1900, ms: 2900, to: { x: 0, up: 0 } }],
              spot: { x: 86, bottom: 22, height: 21 },
            },
            {
              who: "wick",
              pose: "idle",
              facing: "right",
              spot: { x: 24, bottom: 13, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 50.5, bottom: 13, height: 35 },
            },
            {
              who: "glim",
              pose: "idle",
              facing: "right",
              spot: { x: 9, bottom: 13, height: 24 },
            },
          ],
          bubbles: [
            {
              who: "wick",
              line: "story.ch3.wick.kettle",
              left: 1,
              right: 74,
              top: 3,
              at: 700,
            },
            {
              who: "wick",
              line: "story.ch3.wick.guard",
              // (Over Wick, not over you, in Japanese too.)
              left: 21,
              right: 55,
              top: 6,
              at: 3000,
            },
          ],
        },
      ],
    },
  ],
};

/**
 * S1's reaction: the window held, its lantern catches, and Wick says thanks.
 * What Wick has to say about lanterns, a player who skips S1 hears too, after T4
 * (chapter-3-teahouse.ts).
 */
export const CHAPTER_3_WICK_LIT: Comic = {
  id: "ch3.wick-lit",
  place: { after: "c3-s1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.wickLit.title",
  pages: [
    {
      id: "catches",
      panels: [
        {
          backdrop: "gardens-doorway-lit",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 3000,
          },
          actors: [
            {
              who: "wick",
              pose: "idle",
              facing: "down",
              leaves: { at: 900, ms: 700, inStills: true },
              on: "the doorstep",
              spot: { x: 50, bottom: 22.4, height: 41 },
            },
            {
              who: "wickLit",
              pose: "idle",
              facing: "down",
              mood: "happy",
              comes: { at: 900, ms: 700 },
              on: "the doorstep",
              spot: { x: 50, bottom: 22.4, height: 41 },
            },
            {
              who: "glim",
              pose: "idle",
              facing: "left",
              mood: "happy",
              holds: [{ at: 1900, pose: "victory" }],
              on: "the doorstep",
              spot: { x: 57, bottom: 22.4, height: 24 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 33, bottom: 14, height: 38 },
            },
          ],
          cues: [{ at: 800, cue: "lanternCatch" }],
          bubbles: [
            {
              who: "wickLit",
              line: "story.ch3.wick.thanks",
              // (Not over Glim: the tail would brush its leaf. Nor over the
              // lantern.)
              left: 18,
              right: 57,
              top: 0,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
