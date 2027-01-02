/**
 * Chapter 7's opening, before its first stage: a town split in two by an
 * argument, who asks you to settle it, and two friends who can't let go of
 * each other.
 *
 * The two pages after them show chapter 6's own pictures (previously.ts).
 */
import type { Comic } from "../comic-types";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import { CHAPTER_6_LANDING } from "./chapter-6-landing";
import { CHAPTER_6_PROMISE } from "./chapter-6-promise";
import { farThunder } from "./chapter-7-thunder";
import { overTheTown } from "./chapter-7-twins";

export const CHAPTER_7_OPENING: Comic = {
  id: "ch7.opening",
  place: { before: "c7-t1" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.title",
  pages: [
    // Previously: the Hum, and six lights of seven.
    humSoFar({
      tuned: 6,
      lines: [
        "story.ch7.previously.hum",
        "story.ch7.previously.count",
        "story.ch7.previously.hunting",
      ],
    }),
    // Previously: the whisper only you heard.
    previously(CHAPTER_6_LANDING, "where-you-started", {
      id: "only-you",
      caption: "story.ch7.previously.onlyYou",
    }),
    // Previously: the storm in the north.
    previously(CHAPTER_6_PROMISE, "argument", {
      id: "sky-fight",
      caption: "story.ch7.previously.skyFight",
      cue: "grumble",
    }),
    {
      // From above: the power is in the west; a surge, and it is in the east.
      id: "town",
      panels: [
        {
          backdrop: "coilworks-wide-swap",
          width: 1,
          ms: 5000,
          // The blue bolt's clap, a little after it: it is far off.
          cues: [{ at: 1100, cue: "thunder" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -4, y: 10.8, zoom: 1.22 },
            ms: 5000,
          },
          actors: [...overTheTown("hurt")],
          caption: "story.ch7.opening.place",
          captionAt: 1000,
        },
      ],
    },
    {
      // Again, and this time the page says why.
      id: "change-sides",
      panels: [
        {
          backdrop: "coilworks-wide-swap",
          width: 1,
          ms: 3800,
          cues: [{ at: 2000, cue: "powerDown" }],
          shake: { at: 1600, strength: "light" },
          camera: {
            from: { x: -4, y: 10.8, zoom: 1.22 },
            to: { x: -6, y: 16.5, zoom: 1.4 },
            ms: 3800,
          },
          actors: [...overTheTown("hurt")],
          caption: "story.ch7.opening.changeSides",
          captionAt: 600,
        },
      ],
    },
    {
      // Down on the street: somebody has been waiting for you.
      id: "rinse-hello",
      panels: [
        {
          backdrop: "coilworks-street",
          width: 1,
          ms: 5400,
          cues: [{ at: 500, cue: "static" }],
          camera: {
            from: { x: -1, y: 0, zoom: 1.04 },
            to: { x: 1.5, y: 0, zoom: 1.08 },
            ms: 5400,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              walkIn: { from: -10, ms: 1000 },
              spot: { x: 32, bottom: 14, height: 34 },
            },
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              mood: "happy",
              has: { picture: "sock-stuck", x: 46, up: 23, width: 26 },
              spot: { x: 61, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.thankGoodness",
              left: 28,
              right: 3,
              top: 7,
              at: 1000,
            },
            {
              who: "rinse",
              line: "story.ch7.opening.mindTheSocks",
              left: 28,
              right: 3,
              top: 26,
              at: 3300,
            },
          ],
        },
      ],
      replies: [
        { id: "onYourNose", line: "story.ch7.opening.onYourNose" },
        { id: "theSky", line: "story.ch7.opening.theSky" },
      ],
    },
    {
      // About the sock.
      id: "on-everything",
      panels: [
        {
          backdrop: "coilworks-street-close",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 2200,
          },
          actors: [
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              mood: "happy",
              has: { picture: "sock-stuck", x: 46, up: 23, width: 26 },
              noShadow: "cut off",
              spot: { x: 54, bottom: -9, height: 60 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.onEverything",
              left: 20,
              right: 10,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
      after: "onYourNose",
    },
    {
      // About the sky.
      id: "laundry",
      panels: [
        {
          backdrop: "coilworks-street",
          width: 1,
          ms: 7600,
          // After the gold bolt: “That's Fizz and Crackle.”
          cues: [farThunder(4600)],
          camera: {
            from: { x: 1.5, y: 0, zoom: 1.06 },
            to: { x: 1.5, y: 0, zoom: 1.08 },
            ms: 7600,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 28, bottom: 14, height: 34 },
            },
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              has: { picture: "sock-stuck", x: 46, up: 23, width: 26 },
              beats: [{ at: 2600, pose: "jump" }],
              spot: { x: 61, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.notWeather",
              left: 30,
              right: 16,
              top: 7,
              at: 800,
            },
            {
              who: "rinse",
              line: "story.ch7.opening.oneEndEach",
              left: 42,
              right: 3,
              top: 20,
              at: 2800,
            },
          ],
        },
      ],
    },
    {
      // Why the sky is like this.
      id: "off-key",
      panels: [
        {
          backdrop: "coilworks-street-close",
          width: 1,
          ms: 3200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 3200,
          },
          actors: [
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              mood: "focus",
              has: { picture: "sock-stuck", x: 46, up: 23, width: 26 },
              noShadow: "cut off",
              spot: { x: 62, bottom: -9, height: 58 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              noShadow: "cut off",
              spot: { x: 26, bottom: -9, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.arguing",
              left: 30,
              right: 3,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // What you are here to do, and the way there.
      id: "way-up",
      panels: [
        {
          backdrop: "coilworks-street-close",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 5600,
          },
          actors: [
            {
              who: "rinse",
              pose: "idle",
              facing: "right",
              mood: "focus",
              // (The sock is no mirror image: this way round it hangs further out.)
              has: { picture: "sock-stuck", x: 51, up: 23, width: 26 },
              moods: [{ at: 4400, mood: "happy" }],
              noShadow: "cut off",
              spot: { x: 32, bottom: -9, height: 58 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 72, bottom: -9, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.settleThem",
              left: 3,
              right: 24,
              top: 8,
              at: 500,
            },
            {
              who: "rinse",
              line: "story.ch7.opening.acrossTheRoof",
              left: 3,
              right: 24,
              top: 28,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Too fast to see who is there.
      id: "thwack",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 3400,
          cues: [{ at: 950, cue: "clang" }],
          shake: { at: 950, strength: "strong" },
          camera: {
            from: { x: 3, y: 0, zoom: 1.08 },
            to: { x: -3, y: 0, zoom: 1.08 },
            ms: 900,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 26, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 55, bottom: 14, height: 36 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 950, mood: "dizzy" }],
              walkIn: { from: 46, ms: 950, how: "run" },
              // (With its line, which it says at a run.)
              stillComes: { at: 200, ms: 300 },
              spot: { x: 62.5, bottom: 14, height: 31 },
            },
          ],
          sounds: [
            {
              text: "THWACK",
              x: 74,
              bottom: 40,
              tilt: -8,
              size: "loud",
              at: 950,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "quips.voltkit.fastest",
              left: 30,
              right: 3,
              top: 8,
              at: 200,
            },
          ],
        },
      ],
    },
    {
      // Close on one of them, then on the other.
      id: "let-go",
      panels: [
        {
          backdrop: "neon-roof-close",
          width: 0.66,
          ms: 2200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 2200,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              charged: "holds",
              tailHeld: 8,
              spot: { x: 24, bottom: 10, height: 62 },
            },
            {
              // Over Coilemur and measured from it: its tail's orb sits on the
              // magnet's tip in a panel of any shape.
              who: "voltkit",
              pose: "idle",
              mood: "dizzy",
              tilt: 149,
              tailHeld: 0,
              rocks: { by: 1.2, every: 1100, times: 3 },
              spot: { x: 24, aside: 0.884, bottom: 10, height: 53 },
            },
          ],
          // The magnet's light on Low graphics, whose tails don't glow.
          puffs: [{ of: "hold", x: 33, bottom: 9, size: 38, at: 0, ms: 0 }],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.opening.letGoBestie",
              // Beside its paws, so its tail reaches its face.
              left: 45,
              right: 1,
              top: 14,
              at: 400,
            },
          ],
        },
        {
          backdrop: "neon-roof-close",
          width: 0.46,
          ms: 2400,
          camera: {
            from: { x: -4, y: 0, zoom: 1.1 },
            to: { x: -4, y: 0, zoom: 1.14 },
            ms: 2400,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: "cut off",
              charged: "holds",
              tailHeld: 8,
              spot: { x: 50, bottom: -9, height: 60 },
            },
          ],
          // The magnet's light on Low graphics, whose tails don't glow.
          puffs: [{ of: "hold", x: 84, bottom: -10, size: 38, at: 0, ms: 0 }],
          bubbles: [
            {
              who: "coilemur",
              line: "quips.coilemur.stuckTogether",
              left: 5,
              right: 8,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Still upside down.
      id: "stuck",
      panels: [
        {
          backdrop: "neon-roof-close",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 3400,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "normal",
              charged: "holds",
              tailHeld: 8,
              spot: { x: 46.5, bottom: 10, height: 60 },
            },
            {
              // Over Coilemur and measured from it: its tail's orb sits on the
              // magnet's tip in a panel of any shape.
              who: "voltkit",
              pose: "idle",
              mood: "normal",
              moods: [{ at: 500, mood: "hurt" }],
              tilt: 149,
              tailHeld: 0,
              rocks: { by: 1.2, every: 1100, times: 3 },
              spot: { x: 46.5, aside: 0.847, bottom: 10, height: 51.5 },
            },
          ],
          // The magnet's light on Low graphics, whose tails don't glow.
          puffs: [{ of: "hold", x: 51.4, bottom: 9, size: 37, at: 0, ms: 0 }],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.opening.stuck",
              left: 61,
              right: 3,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // It has seen you.
      id: "who-leads",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 5600,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 26, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 56, bottom: 14, height: 36 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 3000, mood: "happy" }],
              spot: { x: 64, bottom: 14, height: 31 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.opening.offToSettle",
              left: 22,
              right: 42,
              top: 8,
              at: 500,
            },
            {
              who: "voltkit",
              line: "story.ch7.opening.tussleMe",
              left: 38,
              right: 3,
              top: 27,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Your turn to say something.
      id: "reply",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 900,
          camera: {
            from: { x: 0, y: -12.5, zoom: 1.25 },
            to: { x: 0, y: -12.5, zoom: 1.27 },
            ms: 900,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 56, bottom: 18, height: 31 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 61.8, bottom: 18, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 34, bottom: 13, height: 35.1 },
            },
          ],
        },
      ],
      replies: [
        { id: "letGo", line: "story.ch7.opening.letGo" },
        { id: "kindOfCute", line: "story.ch7.opening.kindOfCute" },
      ],
    },
    {
      // Coilemur answers for both.
      id: "clingy",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: 0, y: -12.5, zoom: 1.27 },
            to: { x: -6, y: -12.5, zoom: 1.42 },
            ms: 1200,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 56, bottom: 18, height: 31 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 61.8, bottom: 18, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 34, bottom: 13, height: 35.1 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "quips.coilemur.dontLetGo",
              left: 30,
              right: 3,
              top: 8,
              at: 300,
            },
          ],
        },
      ],
    },
  ],
};
