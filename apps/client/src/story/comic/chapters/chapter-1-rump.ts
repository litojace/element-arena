/**
 * Chapter 1, before its side stage (the read-through, P8b): the camp's
 * champion is an Echo of Wombolder. Wombolder has notes.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_RUMP: Comic = {
  id: "ch1.rump",
  place: { before: "c1-s2" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.rump.title",
  pages: [
    {
      // The board first (a rump is top of it), then the champion itself.
      id: "champion",
      panels: [
        {
          backdrop: "camp",
          width: 1,
          ms: 4800,
          cues: [{ at: 250, cue: "whistle", volume: 0.7 }],
          camera: {
            from: { x: 4, y: 0, zoom: 1.08 },
            to: { x: -3, y: 0, zoom: 1.08 },
            ms: 2400,
          },
          props: [
            { picture: "camp-board", spot: { x: 14, bottom: 15, height: 58 } },
            {
              picture: "camp-whistle",
              spot: { x: 50, bottom: 17.4, height: 8.1 },
              front: true,
            },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "listening",
              moods: [{ at: 2600, mood: "determined" }],
              spot: { x: 62, bottom: 14, height: 40 },
            },
            {
              who: "wombolder",
              pose: "victory",
              echo: true,
              mood: "happy",
              comes: { at: 1300, ms: 700 },
              spot: { x: 34, bottom: 14, height: 40 },
            },
            {
              who: "cocoa",
              pose: "idle",
              mood: "happy",
              spot: { x: 50, bottom: 14, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 3000, mood: "gentle" }],
              facing: "left",
              spot: { x: 77, bottom: 14, height: 35 },
            },
          ],
          bubbles: [
            {
              who: "cocoa",
              line: "story.ch1.rump.champion",
              left: 25,
              right: 40,
              top: 6,
              at: 900,
            },
            {
              who: "wombolder",
              line: "story.ch1.rump.charm",
              left: 63,
              right: 2,
              top: 13,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // A request nobody makes twice.
      id: "the-other-me",
      panels: [
        {
          backdrop: "camp",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.16 },
            to: { x: 0, y: 0, zoom: 1.22 },
            ms: 3600,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              mood: "determined",
              moods: [{ at: 1700, mood: "gentle" }],
              gazes: [{ at: 1700, gaze: "right" }],
              noShadow: "cut off",
              spot: { x: 36, bottom: -6, height: 60 },
            },
            {
              who: "wombolder",
              pose: "victory",
              echo: true,
              mood: "happy",
              spot: { x: 72, bottom: 14, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.rump.beatMe",
              left: 48,
              right: 4,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
