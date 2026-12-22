/**
 * Chapter 7, panels 5 and 6 of docs/story/chapter-7.md on
 * claude/story-design: the tug-of-war in the sky, and the one who listens.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_LISTEN: Comic = {
  id: "ch7.listen",
  place: { after: "c7-t2" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.listen.title",
  pages: [
    {
      // Panel 5 · the whole town's lights go out at once.
      id: "out",
      panels: [
        {
          backdrop: "coilworks-wide-out",
          width: 1,
          ms: 2200,
          cues: [{ at: 450, cue: "powerDown" }],
          shake: { at: 500, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.1 },
            to: { x: -4, y: 5, zoom: 1.24 },
            at: 900,
            ms: 1300,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              layer: "mid",
              noShadow: true,
              spot: { x: 59, bottom: 84, height: 2.6 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              layer: "mid",
              noShadow: true,
              tilt: -14,
              spot: { x: 54.2, bottom: 79, height: 13 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              layer: "mid",
              noShadow: true,
              tilt: 14,
              spot: { x: 63.8, bottom: 79, height: 13 },
            },
          ],
          sounds: [
            {
              text: "BZZRT",
              x: 30,
              bottom: 34,
              tilt: -6,
              size: "loud",
              at: 500,
            },
          ],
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
              noShadow: true,
              spot: { x: 50, bottom: 40, height: 9 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              noShadow: true,
              tilt: -16,
              spot: { x: 26, bottom: 24, height: 42 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              noShadow: true,
              tilt: 16,
              spot: { x: 74, bottom: 24, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.listen.itsYou",
              left: 45,
              right: 3,
              top: 8,
              at: 700,
            },
            {
              who: "crackle",
              line: "story.ch7.listen.sigh",
              left: 4,
              right: 58,
              top: 11,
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
          backdrop: "coilworks-street-close",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 4, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1000,
          },
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              noShadow: true,
              spot: { x: 61, bottom: 4, height: 52 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: true,
              spot: { x: 37, bottom: 4, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.listen.holdingOn",
              left: 4,
              right: 44,
              top: 8,
              at: 600,
            },
            {
              who: "voltkit",
              line: "story.ch7.listen.whoDoesThat",
              left: 58,
              right: 3,
              top: 16,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // Panel 6 · Auralynx on its transformer, listening.
      id: "tufts",
      panels: [
        {
          backdrop: "switchyard",
          width: 1,
          ms: 2600,
          // "A transformer's hum, and over it the twins' thunder."
          cues: [
            { at: 100, cue: "current" },
            { at: 1100, cue: "thunder", volume: 0.3 },
            { at: 1350, cue: "grumble", volume: 0.4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 2600,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              spot: { x: 39.5, bottom: 57, height: 25 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "left",
              spot: { x: 54, bottom: 13, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 66, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 77, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "quips.auralynx.earTufts",
              left: 45,
              right: 3,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Closer: one tuft turns to the Ring, then the other.
      id: "last-of-seven",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 4200,
          cues: [
            { at: 100, cue: "current", volume: 0.5 },
            { at: 900, cue: "thunder", volume: 0.3 },
            { at: 1150, cue: "grumble", volume: 0.4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 1, zoom: 1.12 },
            ms: 4200,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              spot: { x: 34, bottom: 4, height: 66 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch7.listen.lastOfSeven",
              left: 46,
              right: 4,
              top: 14,
              at: 400,
            },
            {
              who: "auralynx",
              line: "story.ch7.listen.lastWord",
              left: 46,
              right: 4,
              top: 40,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
