/**
 * Chapter 1, after its side stage (the read-through, P8b): the camp has a
 * new champion.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_RUMP_WON: Comic = {
  id: "ch1.rumpWon",
  place: { after: "c1-s2" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.rumpWon.title",
  pages: [
    {
      // A whistle, a cheer, and the old one bowing out.
      id: "new-champion",
      panels: [
        {
          backdrop: "camp",
          width: 1,
          ms: 4600,
          cues: [{ at: 250, cue: "whistle" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 4600,
          },
          props: [
            {
              picture: "camp-whistle",
              spot: { x: 25, bottom: 16.7, height: 8.7 },
              front: true,
            },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2700, mood: "happy" }],
              spot: { x: 67, bottom: 13, height: 40 },
            },
            {
              who: "wombolder",
              pose: "idle",
              echo: true,
              facing: "left",
              mood: "happy",
              leaves: { at: 3300, ms: 1000, inStills: true },
              spot: { x: 83, bottom: 13, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "happy",
              moods: [{ at: 2700, mood: "gentle" }],
              gazes: [{ at: 2700, gaze: "right" }],
              spot: { x: 42, bottom: 13, height: 40 },
            },
            {
              who: "cocoa",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 900, pose: "basic" }],
              spot: { x: 24, bottom: 13, height: 29 },
            },
          ],
          bubbles: [
            {
              who: "cocoa",
              line: "story.ch1.rump.newChampion",
              left: 3,
              right: 58,
              top: 8,
              at: 500,
            },
            {
              who: "wombolder",
              line: "story.ch1.rump.nearlyWon",
              left: 54,
              right: 3,
              top: 8,
              at: 2700,
            },
          ],
        },
      ],
    },
  ],
};
