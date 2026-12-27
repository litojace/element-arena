/**
 * Chapter 1, after its second stage (the read-through, P4): the tunnel comes
 * down on Plan A. Three heads come up in the square, one of them an Echo's.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_PLAN_B: Comic = {
  id: "ch1.planB",
  place: { after: "c1-t2" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.planB.title",
  pages: [
    {
      // No words: a crack along the roof, they look up, and it comes down.
      id: "roof",
      panels: [
        {
          backdrop: "hollow",
          width: 1,
          ms: 3600,
          cues: [
            { at: 400, cue: "pebbles" },
            { at: 1100, cue: "rumble" },
            { at: 1900, cue: "burst" },
            { at: 2300, cue: "patter" },
          ],
          camera: {
            from: { x: 0, y: -1, zoom: 1.06 },
            to: { x: 0, y: 2, zoom: 1.1 },
            ms: 1700,
          },
          shake: { at: 1950, strength: "strong" },
          props: [
            {
              picture: "rubble-crack",
              spot: { x: 50, bottom: 70, height: 22 },
              at: 400,
              over: 500,
            },
            {
              // Past the eye and out of the frame: rocks never stop in the air.
              picture: "rubble-fall",
              spot: { x: 47, bottom: -80, height: 74 },
              front: true,
              at: 1350,
              over: 120,
              until: 2500,
              slide: {
                from: { x: 0, y: -190 },
                at: 1350,
                ms: 1000,
                falls: true,
              },
            },
          ],
          puffs: [
            {
              of: "dust",
              x: 24,
              bottom: 2,
              size: 46,
              at: 1950,
              ms: 2600,
              blow: -14,
              front: true,
            },
            {
              of: "dust",
              x: 50,
              bottom: 0,
              size: 56,
              at: 1980,
              ms: 2800,
              front: true,
            },
            {
              of: "dust",
              x: 76,
              bottom: 2,
              size: 48,
              at: 2020,
              ms: 2600,
              blow: 14,
              front: true,
            },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              moods: [
                { at: 700, mood: "listening" },
                { at: 1400, mood: "worried" },
              ],
              gazes: [{ at: 700, gaze: "up" }],
              beats: [{ at: 1950, pose: "hurt" }],
              spot: { x: 54, bottom: 17, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 900, mood: "worried" }],
              gazes: [{ at: 900, gaze: "up" }],
              beats: [{ at: 1980, pose: "hurt" }],
              spot: { x: 34, bottom: 17, height: 34 },
            },
          ],
          sounds: [
            {
              text: "KRUMP!",
              x: 64,
              bottom: 42,
              tilt: -8,
              size: "loud",
              at: 1950,
            },
          ],
        },
      ],
    },
    {
      // Up in the square: you, Wombolder with a stone on its head, and an
      // Echo that had a lovely time. The mayor hasn't moved.
      id: "three-heads",
      panels: [
        {
          backdrop: "square-asleep",
          width: 1,
          ms: 4400,
          cues: [{ at: 200, cue: "pebbles" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 0, y: 0, zoom: 1.09 },
            ms: 4400,
          },
          props: [
            {
              picture: "rubble-heap",
              spot: { x: 37, bottom: 3, height: 34 },
              front: true,
            },
          ],
          puffs: [
            {
              of: "dust",
              x: 24,
              bottom: 18,
              size: 24,
              at: 0,
              ms: 2400,
              blow: -16,
            },
            {
              of: "dust",
              x: 50,
              bottom: 18,
              size: 24,
              at: 100,
              ms: 2400,
              blow: 16,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              moods: [{ at: 3400, mood: "gentle" }],
              gazes: [{ at: 3400, gaze: "right" }],
              rise: { at: 300, ms: 340 },
              beats: [{ at: 900, pose: "blink" }],
              spot: { x: 22, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "dizzy",
              moods: [
                { at: 1000, mood: "normal" },
                { at: 3200, mood: "ashamed" },
              ],
              gazes: [{ at: 3200, gaze: "right" }],
              noShadow: "behind a thing",
              rise: { at: 150, ms: 340 },
              has: {
                picture: "rubble-stone",
                x: 2,
                up: 44,
                width: 40,
                tilt: -6,
              },
              spot: { x: 36, bottom: 14, height: 40 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "happy",
              echo: true,
              noShadow: "behind a thing",
              rise: { at: 700, ms: 400 },
              spot: { x: 50, bottom: 14, height: 36 },
            },
            {
              who: "plod",
              pose: "idle",
              facing: "left",
              spot: { x: 78, bottom: 14, height: 28 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planB.fell",
              left: 3,
              right: 53,
              top: 7,
              at: 1200,
            },
            {
              who: "plod",
              line: "story.ch1.planB.quietWay",
              left: 62,
              right: 3,
              top: 15,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // It is already on top of the heap, looking up.
      id: "over",
      panels: [
        {
          backdrop: "square-asleep",
          width: 1,
          ms: 2600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: 1, zoom: 1.14 },
            ms: 2600,
          },
          props: [
            { picture: "rubble-heap", spot: { x: 37, bottom: 3, height: 34 } },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "victory",
              mood: "determined",
              gaze: "right",
              on: "the rubble",
              // Leaping, over loose rubble that would only break it up.
              noShadow: "in the air",
              spot: { x: 37, bottom: 27, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 66, bottom: 19, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planB.over",
              left: 38,
              right: 8,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
