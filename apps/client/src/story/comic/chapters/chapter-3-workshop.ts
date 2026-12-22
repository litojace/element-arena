/**
 * The other side road's stop (docs/story/chapter-3.md, panel 6a, on
 * claude/story-design): on the Lantern Workshop's white wall, a shadow in
 * your own shape waves. You haven't moved. It wants a tussle; and, S2 won,
 * it goes back where it belongs, near enough.
 */
import type { Comic, ComicActor } from "../comic-types";

/** Your shadow, up on the wall by itself. */
const onTheWall = {
  who: "you",
  pose: "idle",
  silhouette: true,
  noShadow: true,
} satisfies Partial<ComicActor>;

export const CHAPTER_3_WORKSHOP: Comic = {
  id: "ch3.workshop",
  place: { before: "c3-s2" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.workshop.title",
  pages: [
    {
      id: "left-behind",
      panels: [
        {
          // Panel 6a · medium · eye level · 3.5 s.
          backdrop: "gardens-workshop",
          width: 1,
          ms: 3900,
          actors: [
            {
              ...onTheWall,
              facing: "down",
              holds: [{ at: 600, pose: "wave" }],
              spot: { x: 24, bottom: 26.5, height: 47 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              turns: [
                { at: 900, facing: "right" },
                { at: 2000, facing: "left" },
              ],
              spot: { x: 49, bottom: 8, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 74, bottom: 14, height: 45 },
            },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.workshop.yours",
              left: 33,
              right: 31,
              top: 5,
              at: 1200,
            },
            {
              who: "shadopus",
              line: "story.ch3.workshop.goodSide",
              left: 33,
              right: 31,
              top: 22,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // Closer: its fists up.
      id: "a-tussle",
      panels: [
        {
          backdrop: "gardens-workshop",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 4, y: 0, zoom: 1.12 },
            ms: 3000,
          },
          actors: [
            {
              ...onTheWall,
              facing: "right",
              beats: [
                { at: 500, pose: "basic" },
                { at: 1300, pose: "basic" },
              ],
              spot: { x: 27, bottom: 26.5, height: 56 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              mood: "happy",
              turns: [{ at: 2300, facing: "right" }],
              spot: { x: 54, bottom: 8, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 77, bottom: 14, height: 45 },
            },
          ],
          cues: [
            { at: 550, cue: "whoosh", volume: 0.6 },
            { at: 1350, cue: "whoosh", volume: 0.6, semitones: 2 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.workshop.wantsATussle",
              left: 38,
              right: 20,
              top: 6,
              at: 1200,
            },
          ],
        },
      ],
    },
  ],
};

/** S2 won: it slides down off the wall and under your feet, a bit crooked. */
export const CHAPTER_3_BACK_ON: Comic = {
  id: "ch3.back-on",
  place: { after: "c3-s2" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.workshop.backOnTitle",
  pages: [
    {
      id: "a-little-crooked",
      panels: [
        {
          backdrop: "gardens-workshop",
          width: 1,
          ms: 4000,
          actors: [
            {
              ...onTheWall,
              facing: "down",
              legs: [{ at: 600, ms: 900, to: { x: 6, up: -20 } }],
              leaves: { at: 1100, ms: 400 },
              spot: { x: 40, bottom: 30, height: 47 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "down",
              noShadow: true,
              leaves: { at: 1700, ms: 100 },
              spot: { x: 50, bottom: 12, height: 47 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "down",
              tag: true,
              lamp: 72,
              comes: { at: 1250, ms: 400 },
              spot: { x: 50, bottom: 12, height: 47 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 78, bottom: 8, height: 42 },
            },
          ],
          cues: [
            { at: 600, cue: "whoosh", volume: 0.7 },
            { at: 1500, cue: "wetPop", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.workshop.backOn",
              left: 58,
              right: 3,
              top: 8,
              at: 1900,
            },
          ],
        },
      ],
    },
  ],
};
