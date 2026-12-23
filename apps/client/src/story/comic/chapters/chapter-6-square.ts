/**
 * Chapter 6 after "Embers Home" (T4): panel 8 of docs/story/chapter-6.md on
 * claude/story-design. The first hearth is lit, by tail; the first bowl is
 * hot; and the wax over the road up lets go.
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
            from: { x: -3, y: -4, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 4200,
          },
          props: [
            {
              // The last ember, let go of on the doorstep.
              picture: "festival-ember",
              spot: { x: 17, bottom: 22, height: 9 },
              until: 900,
              over: 700,
            },
          ],
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 30, bottom: 21, height: 21 },
            },
            {
              who: "bellows",
              pose: "idle",
              facing: "left",
              mood: "happy",
              begins: { x: 12 },
              legs: [{ at: 900, ms: 1800, to: { x: 0 }, gait: "walk" }],
              spot: { x: 76, bottom: 21, height: 19 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 45, bottom: 13, height: 40 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 62, bottom: 13, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 90, bottom: 13, height: 40 },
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
    {
      // At Auntie Ladle's door: somebody says thank you.
      id: "first-bowl",
      panels: [
        {
          backdrop: "hearthhollow-hearth-lit",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 8, y: -2, zoom: 1.16 },
            to: { x: 9, y: -4, zoom: 1.2 },
            ms: 4600,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              mood: "happy",
              has: { picture: "festival-bowl", x: -8, up: 56, width: 40 },
              spot: { x: 32, bottom: 13, height: 27 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              beats: [{ at: 1500, pose: "blink" }],
              spot: { x: 52, bottom: 13, height: 37 },
            },
            {
              who: "zip",
              pose: "idle",
              facing: "left",
              mood: "happy",
              begins: { x: 34 },
              legs: [{ at: 1700, ms: 900, to: { x: 0 }, gait: "run" }],
              spot: { x: 74, bottom: 13, height: 23 },
            },
          ],
          puffs: [
            {
              of: "steam",
              x: 30,
              bottom: 44,
              size: 17,
              at: 100,
              ms: 2200,
              blow: 16,
              front: true,
            },
            {
              of: "steam",
              x: 30,
              bottom: 44,
              size: 19,
              at: 1500,
              ms: 2400,
              blow: 20,
              front: true,
            },
            {
              of: "steam",
              x: 30,
              bottom: 44,
              size: 17,
              at: 3000,
              ms: 2400,
              blow: 16,
              front: true,
            },
          ],
          cues: [
            { at: 200, cue: "fires", volume: 0.7 },
            { at: 2400, cue: "slide", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.square.firstBowl",
              left: 4,
              right: 60,
              top: 5,
              at: 500,
            },
            {
              who: "zip",
              line: "story.ch6.square.eightToGo",
              left: 52,
              right: 8,
              top: 5,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // What it won: the way up. The wax sags, runs, and lets go of the steps.
      id: "wax-melts",
      panels: [
        {
          backdrop: "climb-open",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: -3, y: 0, zoom: 1.06 },
            to: { x: 3, y: 0, zoom: 1.08 },
            ms: 6000,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 500, pose: "skill1" }],
              turns: [{ at: 4200, facing: "right" }],
              spot: { x: 17, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 2300, mood: "hurt" }],
              turns: [{ at: 2300, facing: "left" }],
              spot: { x: 36, bottom: 13, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 89, bottom: 13, height: 38 },
            },
          ],
          cues: [
            { at: 500, cue: "trickle", volume: 0.5 },
            { at: 2300, cue: "pyrandaSqueak" },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.square.melting",
              left: 3,
              right: 68,
              top: 4,
              at: 600,
            },
          ],
        },
      ],
    },
    {
      // The way up, open; and who goes first.
      id: "with-me",
      panels: [
        {
          backdrop: "climb-running",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: -2, y: 0, zoom: 1.05 },
            to: { x: 2, y: 0, zoom: 1.07 },
            ms: 5200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              moods: [{ at: 3600, mood: "happy" }],
              spot: { x: 20, bottom: 13, height: 37 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 40, bottom: 13, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 88, bottom: 13, height: 36 },
            },
          ],
          cues: [{ at: 500, cue: "pyrandaSqueak" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.withMe",
              left: 3,
              right: 68,
              top: 4,
              at: 500,
            },
            {
              who: "cindrake",
              line: "story.ch6.square.inFront",
              left: 35,
              right: 30,
              top: 4,
              at: 2500,
            },
          ],
        },
      ],
    },
  ],
};
