/**
 * Chapter 1, before its fifth stage (the read-through, P9): Plan C, straight
 * through the canyon, where the walls drop a pebble now and then.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_CANYON: Comic = {
  id: "ch1.canyon",
  place: { before: "c1-t5" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.canyon.title",
  pages: [
    {
      // It points at the gate at the far end. The boulder has sat down.
      id: "plan-c",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 4600,
          cues: [{ at: 1700, cue: "pebbles", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 1, zoom: 1.1 },
            ms: 4600,
          },
          props: [
            {
              picture: "pebbles-a",
              spot: { x: 52, bottom: 14, height: 5 },
              at: 1500,
              over: 160,
              slide: { from: { x: 0, y: -95 }, at: 1500, ms: 760, falls: true },
            },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "determined",
              beats: [{ at: 800, pose: "basic" }],
              spot: { x: 34, bottom: 16, height: 41 },
            },
            {
              who: "terradon",
              pose: "sit",
              gazes: [{ at: 2700, gaze: "left" }],
              spot: { x: 74, bottom: 16, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 2900, mood: "gentle" }],
              facing: "right",
              spot: { x: 15, bottom: 16, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.canyon.planC",
              left: 3,
              right: 52,
              top: 7,
              at: 500,
            },
            {
              who: "terradon",
              line: "story.ch1.canyon.longerWalk",
              left: 57,
              right: 3,
              top: 7,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // Pangrove knows where to look: up.
      id: "you-and-i",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 4000,
          cues: [
            { at: 2200, cue: "pebbles", volume: 0.8 },
            { at: 2600, cue: "patter", volume: 0.6 },
          ],
          camera: {
            from: { x: -2, y: 0, zoom: 1.1 },
            to: { x: 2, y: 0, zoom: 1.14 },
            ms: 4000,
          },
          shake: { at: 2650, strength: "light" },
          props: [
            {
              picture: "pebbles-b",
              spot: { x: 78, bottom: 12, height: 6 },
              at: 1900,
              over: 160,
              slide: { from: { x: 0, y: -95 }, at: 1900, ms: 760, falls: true },
            },
            {
              picture: "pebbles-c",
              spot: { x: 42, bottom: 9, height: 6 },
              at: 2200,
              over: 160,
              slide: { from: { x: 0, y: -95 }, at: 2200, ms: 760, falls: true },
            },
          ],
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              facing: "left",
              mood: "gentle",
              moods: [{ at: 2500, mood: "worried" }],
              gazes: [{ at: 2500, gaze: "up" }],
              crest: { lean: 0.4 },
              spot: { x: 56, bottom: 16.5, height: 43 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 2600, mood: "worried" }],
              gazes: [{ at: 2600, gaze: "up" }],
              facing: "right",
              spot: { x: 28, bottom: 16.5, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.canyon.youAndI",
              left: 44,
              right: 3,
              top: 7,
              at: 400,
            },
          ],
        },
      ],
    },
  ],
};
