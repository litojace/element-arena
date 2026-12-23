/**
 * Chapter 7 after its Keepers: three strikes in one moment, two notes that
 * were never off-key, and what comes back once the storm is over.
 */
import type { Comic } from "../comic-types";
import { TOGETHER, overTheTown } from "./chapter-7-twins";

export const CHAPTER_7_ANSWER: Comic = {
  id: "ch7.answer",
  place: { after: "c7-t8" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.answer.title",
  pages: [
    {
      // Split in three: one instant, no words.
      id: "same-moment",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 4000,
          cues: [{ at: 300, cue: "twoThroats" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 100,
          },
          props: [
            {
              picture: "split-gutter",
              spot: { x: 34, bottom: -3, height: 106 },
              front: true,
            },
            {
              picture: "split-gutter",
              spot: { x: 67, bottom: -3, height: 106 },
              front: true,
            },
          ],
          actors: [
            {
              who: "fizz",
              pose: "idle",
              mood: "focus",
              on: "the air",
              noShadow: "in the air",
              tilt: 10,
              spot: { x: 20, bottom: 42, height: 44 },
            },
            {
              who: "you",
              pose: "basic",
              facing: "right",
              mood: "focus",
              at: 0.3,
              beats: [{ at: 60, pose: "basic" }],
              spot: { x: 11, bottom: -6, height: 62 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "focus",
              on: "the air",
              noShadow: "in the air",
              tilt: 10,
              spot: { x: 58, bottom: 42, height: 44 },
            },
            {
              who: "coilemur",
              pose: "basic",
              facing: "right",
              mood: "focus",
              at: 0.3,
              noShadow: "cut off",
              beats: [{ at: 60, pose: "basic" }],
              spot: { x: 52, bottom: -6, height: 54 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 39.7, bottom: -6, height: 46 },
            },
            {
              who: "ribbon",
              pose: "idle",
              light: 1,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 84.4, bottom: 46, height: 13, width: 34 },
            },
          ],
          sounds: [
            {
              text: "DING",
              x: 77,
              bottom: 16,
              tilt: -3,
              size: "loud",
              at: 300,
            },
          ],
        },
      ],
    },
    {
      // The ring of it fades. They look at each other, for the first time.
      id: "heard-you",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 5200,
          cues: [{ at: 200, cue: "rainEnds", volume: 0.6 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 5200,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              light: 0.4,
              on: "the air",
              noShadow: "hanging",
              spot: { x: 50, bottom: 20.1, height: 17, width: 40, inset: 19 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 500, mood: "happy" }],
              floats: 3.3,
              grips: 1,
              spot: { x: 30, bottom: 13.8, height: 50 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "normal",
              moods: [{ at: 2900, mood: "happy" }],
              floats: 3.3,
              grips: -1,
              spot: { x: 70, bottom: 13.8, height: 50 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.heardYou",
              left: 0,
              right: 62,
              top: 3,
              at: 700,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.neitherWereYou",
              left: 56,
              right: 3,
              top: 12,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // The quiet page: no joke, no lettering.
      id: "not-apart",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 6000,
          cues: [{ at: 200, cue: "rainEnds", volume: 0.5 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 6000,
          },
          actors: [
            ...TOGETHER,
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 33, bottom: 17.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 51, bottom: 17.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 61, bottom: 17.5, height: 21 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.notApart",
              left: 3,
              right: 54,
              top: 7,
              at: 1200,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.nextNote",
              left: 48,
              right: 3,
              top: 7,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Nose to nose again, and it doesn't hurt anyone. Fizz's last word has a\npanel of its own, so it is read last.
      id: "rang-first",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 0.64,
          ms: 2700,
          cues: [
            { at: 300, cue: "muffled", volume: 0.6 },
            { at: 1500, cue: "grumble", volume: 0.3 },
          ],
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              on: "the air",
              noShadow: "hanging",
              spot: { x: 50, bottom: 21.1, height: 15, width: 46, inset: 19.5 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              floats: 3.3,
              grips: 1,
              spot: { x: 27, bottom: 13.8, height: 49.5 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              floats: 3.3,
              grips: -1,
              spot: { x: 73, bottom: 13.8, height: 49.5 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.rangFirst",
              left: 3,
              right: 47,
              top: 7,
              at: 400,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.didNot",
              left: 57,
              right: 4,
              top: 7,
              at: 1600,
            },
          ],
        },
        {
          backdrop: "ring-clear-close",
          width: 0.36,
          ms: 1800,
          cues: [{ at: 200, cue: "muffled", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 400,
          },
          actors: [
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 48, bottom: -14, height: 82 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.didSo",
              left: 8,
              right: 8,
              top: 7,
              at: 200,
            },
          ],
        },
      ],
    },
    {
      // Below them, a tail that has let go.
      id: "good-here",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 5600,
          cues: [{ at: 300, cue: "powerDown", volume: 0.4 }],
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 36, bottom: -9, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              moods: [{ at: 4200, mood: "happy" }],
              spot: { x: 64, bottom: -9, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.answer.tailLetGo",
              left: 3,
              right: 50,
              top: 8,
              at: 700,
            },
            {
              who: "coilemur",
              line: "story.ch7.answer.goNow",
              left: 3,
              right: 50,
              top: 28,
              at: 2500,
            },
            {
              who: "voltkit",
              line: "story.ch7.answer.goodHere",
              left: 56,
              right: 3,
              top: 27,
              at: 4100,
            },
          ],
        },
      ],
    },
    {
      // What they had stopped playing, back.
      id: "play-catch",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 4600,
          cues: [
            { at: 700, cue: "sparkThrow" },
            { at: 1450, cue: "sparkCatch" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 100,
          },
          props: [
            {
              picture: "lightning-ball",
              spot: { x: 61.5, bottom: 50, height: 17 },
              slide: { from: { x: -22, y: 3 }, at: 700, ms: 800 },
            },
          ],
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              on: "the air",
              noShadow: "hanging",
              spot: { x: 50, bottom: 44.5, height: 8, width: 40, inset: 10 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              on: "the air",
              floats: 14,
              grips: 1,
              beats: [{ at: 700, pose: "basic" }],
              spot: { x: 30, bottom: 37, height: 31 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "right",
              mood: "normal",
              on: "the air",
              moods: [{ at: 1700, mood: "happy" }],
              floats: 14,
              grips: -1,
              spot: { x: 70, bottom: 37, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 44, bottom: 17.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              mood: "happy",
              spot: { x: 54, bottom: 17.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              mood: "happy",
              spot: { x: 63, bottom: 17.5, height: 21 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.catch",
              left: 3,
              right: 58,
              top: 8,
              at: 300,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.missedThis",
              left: 56,
              right: 3,
              top: 8,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // From above: the dark half comes up, and stays.
      id: "town-lit",
      panels: [
        {
          backdrop: "coilworks-wide-whole",
          width: 1,
          ms: 5200,
          cues: [{ at: 600, cue: "band" }],
          camera: {
            from: { x: -4, y: 5, zoom: 1.24 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 4000,
          },
          actors: [...overTheTown("happy")],
          caption: "story.ch7.answer.bothHalves",
          captionAt: 1400,
        },
      ],
    },
    {
      // The street again, with nothing pulling at it.
      id: "a-pair",
      panels: [
        {
          backdrop: "coilworks-street-clear",
          width: 1,
          ms: 5600,
          cues: [
            { at: 200, cue: "tramBell", volume: 0.4 },
            { at: 700, cue: "static", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 1, y: 0, zoom: 1.08 },
            ms: 5600,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              mood: "happy",
              has: { picture: "sock-pair", x: 47, up: 19, width: 40 },
              spot: { x: 62, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.answer.aPair",
              left: 28,
              right: 3,
              top: 7,
              at: 600,
            },
            {
              who: "rinse",
              line: "story.ch7.answer.haveToHold",
              left: 28,
              right: 3,
              top: 26,
              at: 3000,
            },
          ],
        },
      ],
    },
  ],
};
