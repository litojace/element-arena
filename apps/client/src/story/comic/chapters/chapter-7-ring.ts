/**
 * Chapter 7 before the Keepers: the top of the Conductor Ring, the two who
 * hold on too hard, why neither can let go, and why this takes a tussle.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_RING: Comic = {
  id: "ch7.ring",
  place: { before: "c7-t8" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.ring.title",
  pages: [
    {
      // The last step.
      id: "top",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 3600,
          cues: [
            { at: 200, cue: "patter", volume: 0.6 },
            { at: 900, cue: "thunder", volume: 0.4 },
          ],
          camera: {
            from: { x: 2, y: -2, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 1200,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 47, bottom: -9, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "happy",
              tilt: -24,
              noShadow: "hanging",
              spot: { x: 34, bottom: 4.5, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              noShadow: "cut off",
              spot: { x: 76, bottom: -9, height: 56 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.ring.soManyStairs",
              left: 3,
              right: 60,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.ring.wereCarried",
              left: 44,
              right: 24,
              top: 12,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Wide, low: the two of them, whole at last.
      id: "visitors",
      panels: [
        {
          backdrop: "ring-storm",
          width: 1,
          ms: 4800,
          cues: [
            { at: 700, cue: "fray" },
            { at: 1500, cue: "thunder", volume: 0.5 },
            { at: 3200, cue: "grumble", volume: 0.7 },
          ],
          shake: { at: 800, strength: "light" },
          camera: {
            from: { x: 0, y: -8, zoom: 1.2 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 1500,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.4,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 52, bottom: 42.8, height: 12, width: 46, inset: 11 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              floats: 10,
              tilt: -14,
              grips: 1,
              spot: { x: 29, bottom: 28.6, height: 35.5 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              floats: 10,
              tilt: 14,
              grips: -1,
              spot: { x: 75, bottom: 28.6, height: 35.5 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 42, bottom: 17.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 52, bottom: 17.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 61, bottom: 17.5, height: 21 },
            },
          ],
          sounds: [
            {
              text: "KRZZZT",
              x: 44,
              bottom: 66,
              tilt: -5,
              size: "loud",
              at: 800,
              until: 1800,
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.ring.visitors",
              left: 7,
              right: 43,
              top: 3,
              at: 1800,
            },
            {
              who: "crackle",
              line: "story.ch7.ring.tellFizz",
              left: 59,
              right: 4,
              top: 3,
              at: 3500,
            },
          ],
        },
      ],
    },
    {
      // What each of them is afraid of.
      id: "why-not-let-go",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 7000,
          cues: [
            { at: 300, cue: "fray" },
            { at: 2600, cue: "muffled", volume: 0.6 },
            { at: 5000, cue: "grumble", volume: 0.4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 7000,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "normal",
              spot: { x: 11, bottom: 5, height: 38 },
            },
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.5,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 57, bottom: 25, height: 23, width: 46, inset: 17.9 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              on: "the air",
              floats: 2.5,
              tilt: -8,
              grips: 1,
              spot: { x: 34, bottom: 12.2, height: 48 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              on: "the air",
              floats: 2.5,
              tilt: 8,
              grips: -1,
              spot: { x: 80, bottom: 12.2, height: 48 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.ring.soTired",
              left: 2,
              right: 68,
              top: 8,
              at: 500,
            },
            {
              who: "fizz",
              line: "story.ch7.ring.loseOurNote",
              left: 41,
              right: 29,
              top: 8,
              at: 2600,
            },
            {
              who: "crackle",
              line: "story.ch7.ring.youFirst",
              left: 74,
              right: 2,
              top: 8,
              at: 5000,
            },
          ],
        },
      ],
    },
    {
      // Close on the ribbon's middle: it is fraying, and they know.
      id: "we-know",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 4200,
          cues: [
            { at: 300, cue: "fray" },
            { at: 2500, cue: "thunder", volume: 0.6 },
            { at: 2600, cue: "grumble", volume: 0.6 },
          ],
          shake: { at: 2500, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 1000,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 10.6, bottom: 5, height: 40 },
            },
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.5,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 57, bottom: 28.5, height: 27, width: 52, inset: 21.6 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              floats: 2.5,
              tilt: -8,
              grips: 1,
              spot: { x: 31, bottom: 13, height: 58 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              floats: 2.5,
              tilt: 8,
              grips: -1,
              spot: { x: 83, bottom: 13, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.ring.itSnaps",
              left: 2,
              right: 60,
              top: 8,
              at: 500,
            },
            {
              who: "ribbon",
              line: "story.ch7.ring.weKnow",
              left: 56,
              right: 26,
              top: 10,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // Who takes whom.
      id: "tussle-first",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 6600,
          cues: [{ at: 300, cue: "grumble", volume: 0.4 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 6600,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              noShadow: "cut off",
              spot: { x: 20, bottom: -13, height: 56 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 48, bottom: -13, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 5200, mood: "happy" }],
              noShadow: "cut off",
              spot: { x: 64.5, bottom: -13, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.ring.weTussle",
              left: 3,
              right: 47,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.ring.takeFizz",
              left: 3,
              right: 47,
              top: 28,
              at: 3000,
            },
            {
              who: "voltkit",
              line: "story.ch7.ring.illCount",
              left: 56,
              right: 3,
              top: 30,
              at: 4900,
            },
          ],
        },
      ],
    },
    {
      // The two of them turn to look. No words.
      id: "they-turn",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 2200,
          cues: [
            { at: 200, cue: "thunder", volume: 0.7 },
            { at: 500, cue: "fray", volume: 0.7 },
          ],
          shake: { at: 250, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2200,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.6,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 50, bottom: 40.1, height: 18, width: 40, inset: 20 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "down",
              mood: "focus",
              floats: 11,
              tilt: -8,
              grips: 1,
              spot: { x: 30, bottom: 22, height: 54 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "down",
              mood: "focus",
              floats: 11,
              tilt: 8,
              grips: -1,
              spot: { x: 70, bottom: 22, height: 54 },
            },
          ],
        },
      ],
    },
  ],
};
