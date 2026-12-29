/**
 * Chapter 6 after its first side stage (S1): the lanterns are down and safe,
 * and Granny Maple finds the oldest wish. Its last comic says whose it is.
 */
import type { Comic, ComicProp } from "../comic-types";

/** The oldest wish, stood before Granny Maple, clear of the stone behind. */
const THE_OLDEST: ComicProp = {
  picture: "festival-lantern-old-stood",
  spot: { x: 28, bottom: 8.5, height: 18 },
};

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
          props: [THE_OLDEST],
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2300, mood: "focus" }],
              spot: { x: 40, bottom: 13, height: 31 },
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
      // The oldest one, closer; and a secret kept from you.
      id: "whose-it-is",
      panels: [
        {
          backdrop: "wish-wall-cleared",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 5, y: -3, zoom: 1.12 },
            to: { x: 7, y: -6.5, zoom: 1.2 },
            ms: 3600,
          },
          props: [THE_OLDEST],
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "left",
              spot: { x: 40, bottom: 13, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 15, bottom: 13, height: 40 },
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
