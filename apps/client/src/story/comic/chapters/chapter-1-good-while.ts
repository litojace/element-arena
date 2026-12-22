/**
 * Chapter 1, panels 12 to 14: after the Keeper, by the north wall. What it
 * was holding up; a while when nobody says anything; what it was not.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_GOOD_WHILE: Comic = {
  id: "ch1.goodWhile",
  place: { after: "c1-t8" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    {
      // Panel 12 · medium, the camera still · 5.5 s, on two pages: four
      // lines, two at a time.
      id: "holding-it",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 3200,
          cues: [{ at: 200, cue: "pebbles" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 3200,
          },
          puffs: [
            {
              of: "dust",
              x: 70,
              bottom: 6,
              size: 20,
              at: 0,
              ms: 2800,
              blow: 10,
            },
            {
              of: "dust",
              x: 40,
              bottom: 5,
              size: 16,
              at: 150,
              ms: 2800,
              blow: -12,
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              mood: "dizzy",
              light: 0.3,
              spot: { x: 62, bottom: 9, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              spot: { x: 26, bottom: 11, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.humsWrong",
              left: 14,
              right: 46,
              top: 6,
              at: 600,
            },
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.outOfTune",
              left: 56,
              right: 2,
              top: 6,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      id: "with-your-face",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 2600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 2600,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              mood: "normal",
              light: 0.3,
              spot: { x: 62, bottom: 9, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              spot: { x: 26, bottom: 11, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.withYourFace",
              left: 3,
              right: 50,
              top: 7,
              at: 400,
            },
            {
              who: "cragmuff",
              line: "story.ch1.hmph",
              left: 60,
              right: 14,
              top: 9,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      // Panel 13 · wide · 6 s: the quiet one. No joke, no lettered sound,
      // no bubble, nothing shakes. One at a time they sit, backs to the wall.
      id: "quiet",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 6000,
          cues: [{ at: 400, cue: "breeze", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 6000,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              mood: "normal",
              light: 0.2,
              spot: { x: 56, bottom: 23, height: 56 },
            },
            {
              who: "wombolder",
              pose: "idle",
              holds: [{ at: 500, pose: "sit" }],
              spot: { x: 38, bottom: 24, height: 34 },
            },
            {
              who: "terradon",
              pose: "idle",
              mood: "happy",
              holds: [{ at: 2000, pose: "sit" }],
              spot: { x: 72, bottom: 24, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              holds: [{ at: 3500, pose: "sit" }],
              tag: true,
              spot: { x: 25, bottom: 24, height: 34 },
            },
          ],
          caption: "story.ch1.goodWhile.while",
          captionAt: 4500,
        },
      ],
    },
    {
      // Panel 14 · close · 4 s, by the same wall in the same late light: its
      // horns dim, Wombolder's grin at the frame's edge.
      id: "never-me",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 4000,
          // The ground, once more, only just.
          cues: [{ at: 1000, cue: "hum", volume: 0.5 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: -1, zoom: 1.12 },
            ms: 3000,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              mood: "normal",
              light: 0.1,
              spot: { x: 56, bottom: -10, height: 73 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "happy",
              facing: "right",
              noShadow: true,
              spot: { x: 7, bottom: -34, height: 82 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.neverMe",
              left: 12,
              right: 41,
              top: 9,
              at: 500,
            },
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.tellNoOne",
              left: 62,
              right: 2,
              top: 9,
              at: 2000,
            },
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.everyone",
              left: 2,
              right: 72,
              top: 28,
              at: 3200,
            },
          ],
        },
      ],
    },
  ],
};
