/**
 * Chapter 7 after stage 2: the town goes dark, the Twins are at it in the sky,
 * and the one who listens says what is wrong with their note, and what is
 * missing after it. Then a way to the Ring.
 */
import type { Comic } from "../comic-types";
import { overTheTown } from "./chapter-7-twins";

export const CHAPTER_7_LISTEN: Comic = {
  id: "ch7.listen",
  place: { after: "c7-t2" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.listen.title",
  pages: [
    {
      // The whole town's lights go out at once.
      id: "out",
      panels: [
        {
          backdrop: "coilworks-wide-out",
          width: 1,
          ms: 3400,
          cues: [{ at: 450, cue: "powerDown" }],
          shake: { at: 500, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.1 },
            to: { x: -4, y: 10, zoom: 1.24 },
            at: 900,
            ms: 1300,
          },
          actors: [...overTheTown("hurt")],
          sounds: [
            {
              text: "BZZRT",
              x: 30,
              bottom: 40,
              tilt: -6,
              size: "loud",
              at: 500,
              until: 1800,
            },
          ],
          caption: "story.ch7.listen.wentDark",
          captionAt: 1500,
        },
      ],
    },
    {
      // Up to the two of them, and what they shout.
      id: "tug",
      panels: [
        {
          backdrop: "coilworks-sky",
          width: 1,
          ms: 3600,
          cues: [
            { at: 300, cue: "muffled" },
            { at: 1900, cue: "grumble", volume: 0.6 },
          ],
          camera: {
            from: { x: 0, y: 6, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1500,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              on: "the air",
              noShadow: "hanging",
              spot: { x: 50, bottom: 45.8, height: 6.4, width: 48, inset: 14 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              noShadow: "in the air",
              tilt: -16,
              grips: 1,
              spot: { x: 26, bottom: 24, height: 42 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              noShadow: "in the air",
              tilt: 16,
              grips: -1,
              spot: { x: 74, bottom: 24, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.listen.itsYou",
              left: 3,
              right: 50,
              top: 8,
              at: 700,
            },
            {
              who: "crackle",
              line: "story.ch7.listen.sigh",
              left: 54,
              right: 4,
              top: 8,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // Down to Coilemur, looking up, with somebody on its tail.
      id: "holding-on",
      panels: [
        {
          backdrop: "coilworks-street-out-close",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 4, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1000,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 41, bottom: -9, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 57.5, bottom: -9, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.listen.holdingOn",
              left: 3,
              right: 46,
              top: 8,
              at: 600,
            },
            {
              who: "voltkit",
              line: "story.ch7.listen.whoDoesThat",
              left: 60,
              right: 3,
              top: 8,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // A moment later. Nobody lets go of anybody.
      id: "no-idea",
      panels: [
        {
          backdrop: "coilworks-street-out-close",
          width: 1,
          ms: 2800,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 3, y: 2, zoom: 1.2 },
            ms: 2600,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "normal",
              noShadow: "cut off",
              spot: { x: 41, bottom: -9, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 57.5, bottom: -9, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.listen.noIdea",
              left: 3,
              right: 56,
              top: 14,
              at: 1100,
            },
          ],
        },
      ],
    },
    {
      // Somebody dry, in the rain, on a transformer.
      id: "on-the-transformer",
      panels: [
        {
          backdrop: "switchyard",
          width: 0.42,
          ms: 2600,
          cues: [
            { at: 100, cue: "current", volume: 0.6 },
            { at: 200, cue: "rain", volume: 0.4 },
          ],
          actors: [
            // (Voltkit in front: the tail holds it, off its nose.)
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 32, bottom: -8, height: 64 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 74, bottom: -8, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.listen.whyThere",
              left: 6,
              right: 6,
              top: 8,
              at: 500,
            },
          ],
        },
        {
          backdrop: "switchyard",
          width: 0.58,
          ms: 3000,
          cues: [{ at: 200, cue: "current", volume: 0.5 }],
          camera: {
            from: { x: 10, y: 9, zoom: 1.22 },
            to: { x: 12, y: 10, zoom: 1.25 },
            ms: 3000,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              on: "the transformer",
              spot: { x: 37.8, bottom: 57, height: 19 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.bestSeat",
              left: 32,
              right: 10,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // What it hears.
      id: "tufts",
      panels: [
        {
          backdrop: "switchyard",
          width: 1,
          ms: 2600,
          cues: [
            { at: 100, cue: "current" },
            { at: 1100, cue: "thunder", volume: 0.3 },
            { at: 1350, cue: "grumble", volume: 0.4 },
          ],
          camera: {
            from: { x: 2, y: 3, zoom: 1.18 },
            to: { x: 2, y: 4, zoom: 1.21 },
            ms: 2600,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              on: "the transformer",
              spot: { x: 37, bottom: 57, height: 19 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 54, bottom: 22, height: 25 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 64, bottom: 22, height: 25 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 71.5, bottom: 22, height: 22 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "quips.auralynx.earTufts",
              // Past the tips of its ears, however narrow the line.
              left: 40,
              right: 22,
              top: 7,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Closer: one clap, then the other.
      id: "last-of-seven",
      panels: [
        {
          backdrop: "switchyard-close",
          width: 1,
          ms: 5600,
          cues: [
            { at: 100, cue: "current", volume: 0.5 },
            { at: 1200, cue: "thunder", volume: 0.4 },
            { at: 1900, cue: "grumble", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 5600,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 36, bottom: -9, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.twoClaps",
              left: 12,
              right: 4,
              top: 8,
              at: 500,
            },
            {
              who: "auralynx",
              line: "story.ch7.listen.lastOfSeven",
              left: 12,
              right: 4,
              top: 28,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Counted on its claws. Nobody has an answer (the finale does).
      id: "two-short",
      panels: [
        {
          backdrop: "switchyard-close",
          width: 1,
          ms: 3800,
          cues: [{ at: 100, cue: "current", volume: 0.4 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -2, y: 0, zoom: 1.05 },
            ms: 3800,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              mood: "normal",
              noShadow: "cut off",
              spot: { x: 30, bottom: -9, height: 56 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "down",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 66, bottom: -9, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.listen.twoShort",
              left: 36,
              right: 4,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The question the whole story asks.
      id: "missing-word",
      panels: [
        {
          backdrop: "switchyard-close",
          width: 0.62,
          ms: 4600,
          cues: [
            { at: 100, cue: "current", volume: 0.4 },
            { at: 600, cue: "grumble", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 4600,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 28, bottom: -9, height: 54 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 72, bottom: -9, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.lastWord",
              left: 3,
              right: 42,
              top: 8,
              at: 500,
            },
            {
              who: "voltkit",
              line: "story.ch7.listen.whatWord",
              left: 64,
              right: 3,
              top: 8,
              at: 3000,
            },
          ],
        },
        {
          backdrop: "switchyard-close",
          width: 0.38,
          ms: 2600,
          cues: [{ at: 100, cue: "current", volume: 0.3 }],
          camera: {
            from: { x: 4, y: 0, zoom: 1.1 },
            to: { x: 5, y: 0, zoom: 1.14 },
            ms: 2600,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "down",
              mood: "normal",
              noShadow: "cut off",
              spot: { x: 50, bottom: -9, height: 60 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.hopedYouKnew",
              left: 6,
              right: 6,
              top: 10,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Down among the rails: the way on.
      id: "to-the-tram",
      panels: [
        {
          backdrop: "switchyard",
          width: 1,
          ms: 5200,
          cues: [
            { at: 200, cue: "rain", volume: 0.5 },
            { at: 1400, cue: "thunder", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 5200,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 18, bottom: 14, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 37, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 66, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 75, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.ifItRuns",
              left: 3,
              right: 54,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.listen.offTheWire",
              left: 50,
              right: 2,
              top: 8,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // And who sits on the depot roof (stage 4's Echoes).
      id: "one-is-mine",
      panels: [
        {
          backdrop: "switchyard",
          width: 0.42,
          ms: 2800,
          cues: [{ at: 100, cue: "current", volume: 0.4 }],
          camera: {
            from: { x: 9.5, y: 0, zoom: 1.2 },
            to: { x: 10, y: 0, zoom: 1.24 },
            ms: 2800,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 58, bottom: -8, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.oneIsMine",
              left: 6,
              right: 6,
              top: 8,
              at: 500,
            },
          ],
        },
        {
          backdrop: "neon-roof",
          width: 0.58,
          ms: 2800,
          cues: [
            { at: 200, cue: "rain", volume: 0.4 },
            { at: 700, cue: "static", volume: 0.4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.09 },
            ms: 2800,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 38, bottom: 15, height: 38 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 66, bottom: 15, height: 38 },
            },
          ],
        },
      ],
    },
  ],
};
