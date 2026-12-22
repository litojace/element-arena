/**
 * Chapter 6 after its first side stage (S1): the lanterns are down and safe,
 * and Granny Maple finds the oldest wish. Its last comic says whose it is.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_WISHES_SAFE: Comic = {
  id: "ch6.wishesSafe",
  place: { after: "c6-s1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.wishesSafe.title",
  pages: [
    {
      // The wall bare, the kiosk full.
      id: "all-safe",
      panels: [
        {
          backdrop: "wish-wall-cleared",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 3, y: -2, zoom: 1.1 },
            ms: 4600,
          },
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 2300, mood: "focus" }],
              has: {
                picture: "festival-lantern-old",
                x: -34,
                up: 34,
                width: 34,
              },
              spot: { x: 40, bottom: 15, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 15, bottom: 13, height: 40 },
            },
          ],
          cues: [{ at: 200, cue: "paper" }],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.allSafe",
              left: 22,
              right: 30,
              top: 3,
              at: 400,
            },
            {
              who: "maple",
              line: "story.ch6.wall.theOldest",
              left: 22,
              right: 30,
              top: 20,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // The oldest one, close; and a secret kept.
      id: "whose-it-is",
      panels: [
        {
          backdrop: "wish-wall-cleared",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 6, y: -4, zoom: 1.2 },
            to: { x: 8, y: -5, zoom: 1.3 },
            ms: 3600,
          },
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "left",
              mood: "happy",
              has: {
                picture: "festival-lantern-old",
                x: -34,
                up: 34,
                width: 34,
              },
              spot: { x: 40, bottom: 15, height: 31 },
            },
          ],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.notTelling",
              left: 28,
              right: 34,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
