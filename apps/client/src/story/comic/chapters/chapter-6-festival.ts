/**
 * Chapter 6's happy ending (after T8): every hearth lit, a late guest home,
 * and Pyranda, who no longer needs to ask. What goes up after it, and what
 * comes next, is chapter-6-promise.ts.
 */
import type { Comic } from "../comic-types";
import { wish } from "./chapter-6-night";

export const CHAPTER_6_FESTIVAL: Comic = {
  id: "ch6.festival",
  place: { after: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.festival.title",
  pages: [
    {
      // Every window lit. The soup joke lands last.
      id: "all-nine",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: -6, zoom: 1.2 },
            to: { x: 0, y: 1, zoom: 1.06 },
            ms: 5600,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              mood: "happy",
              has: { picture: "festival-bowl", x: -8, up: 56, width: 40 },
              moods: [{ at: 3800, mood: "hurt" }],
              spot: { x: 32, bottom: 13, height: 27 },
            },
            {
              who: "zip",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 55, bottom: 13, height: 22 },
            },
            {
              who: "petal",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 66, bottom: 13, height: 22 },
            },
            {
              who: "bellows",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 80, bottom: 13, height: 27 },
            },
          ],
          caption: "story.ch6.festival.everyHearth",
          captionAt: 700,
          cues: [{ at: 200, cue: "softCheer" }],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.festival.missGazpacho",
              left: 36,
              right: 28,
              top: 24,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // It was missed, and nobody scolds.
      id: "youre-late",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: -1, zoom: 1.2 },
            ms: 5800,
          },
          props: [
            {
              picture: "wish-wall-chair",
              spot: { x: 34, bottom: 11.7, height: 45 },
            },
            {
              picture: "wish-wall-chair-near",
              spot: { x: 34, bottom: 11.7, height: 45 },
              front: true,
            },
          ],
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "right",
              mood: "happy",
              on: "the chair",
              noShadow: "behind a thing",
              spot: { x: 34, bottom: 30.8, height: 29 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.35,
              on: "the air",
              floats: 16,
              moods: [{ at: 4400, mood: "happy" }],
              spot: { x: 66, bottom: 30, height: 34 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 85, bottom: 13, height: 36 },
            },
          ],
          cues: [{ at: 300, cue: "chair" }],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.festival.youreLate",
              left: 6,
              right: 58,
              top: 5,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.festival.stillOn",
              left: 50,
              right: 6,
              top: 3,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Home.
      id: "it-is-now",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 2, y: -1, zoom: 1.16 },
            to: { x: 4, y: -2, zoom: 1.24 },
            ms: 3600,
          },
          props: [
            {
              picture: "wish-wall-chair",
              spot: { x: 34, bottom: 11.7, height: 45 },
            },
            {
              picture: "wish-wall-chair-near",
              spot: { x: 34, bottom: 11.7, height: 45 },
              front: true,
            },
          ],
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "right",
              mood: "happy",
              on: "the chair",
              noShadow: "behind a thing",
              spot: { x: 34, bottom: 30.8, height: 29 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.45,
              on: "the air",
              floats: 12,
              moods: [{ at: 1500, mood: "happy" }],
              spot: { x: 62, bottom: 26, height: 32 },
            },
          ],
          cues: [{ at: 1500, cue: "softCheer", volume: 0.6 }],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.festival.itIsNow",
              left: 16,
              right: 54,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The end of its counting: nobody has to tell it.
      id: "forty-eight",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 6400,
          camera: {
            from: { x: 0, y: -2, zoom: 1.16 },
            to: { x: 0, y: -4, zoom: 1.24 },
            ms: 6400,
          },
          actors: [
            {
              who: "maple",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 30, bottom: 13, height: 31 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              has: {
                picture: "festival-chestnut-roasted",
                x: 24,
                up: -5,
                width: 24,
              },
              moods: [
                { at: 2600, mood: "focus" },
                { at: 4500, mood: "happy" },
              ],
              beats: [{ at: 4600, pose: "jump" }],
              spot: { x: 60, bottom: 13, height: 40 },
            },
          ],
          cues: [
            { at: 300, cue: "nut", volume: 0.6 },
            { at: 4600, cue: "pyrandaSqueak", semitones: 5 },
          ],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.festival.fortyEight",
              left: 3,
              right: 62,
              top: 5,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.festival.iWasBrave",
              left: 46,
              right: 20,
              top: 3,
              at: 2600,
            },
            {
              who: "pyranda",
              line: "story.ch6.festival.didntAsk",
              left: 46,
              right: 20,
              top: 20,
              at: 4500,
            },
          ],
        },
      ],
    },
    {
      // The lanterns leave the ground; one is older, and small.
      id: "oldest-wish",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -4.5, zoom: 1.16 },
            to: { x: 0, y: 1, zoom: 1.06 },
            ms: 6800,
          },
          props: [
            wish(10, 70, 11, 200),
            wish(76, 72, 10, 600),
            wish(92, 62, 13, 1000),
            wish(86, 82, 8, 1400),
            {
              picture: "festival-lantern-old-lit",
              spot: { x: 66, bottom: 34, height: 27 },
              slide: { from: { x: -5, y: 22 }, at: 200, ms: 4600 },
            },
          ],
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 32, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 600, pose: "jump" }],
              spot: { x: 53, bottom: 13, height: 37 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 84, bottom: 13, height: 38 },
            },
          ],
          cues: [
            { at: 200, cue: "paper" },
            { at: 1800, cue: "softCheer", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.festival.thatOnesMine",
              left: 26,
              right: 42,
              top: 3,
              at: 1000,
            },
          ],
        },
      ],
    },
    {
      // It lets its wish go.
      id: "done-with-it",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: 0, y: 1, zoom: 1.06 },
            ms: 5200,
          },
          props: [
            wish(8, 76, 10, 100),
            wish(90, 74, 11, 500),
            {
              picture: "festival-lantern-old-lit",
              spot: { x: 65, bottom: 50, height: 22 },
              slide: { from: { x: -1, y: 18 }, at: 200, ms: 4600 },
            },
          ],
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 32, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              turns: [{ at: 2300, facing: "right" }],
              spot: { x: 53, bottom: 13, height: 37 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 84, bottom: 13, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.festival.wantItBack",
              left: 8,
              right: 66,
              top: 6,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.festival.doneWithIt",
              left: 36,
              right: 26,
              top: 5,
              at: 2400,
            },
          ],
        },
      ],
    },
  ],
};
