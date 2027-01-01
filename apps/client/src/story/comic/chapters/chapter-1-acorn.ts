/**
 * Chapter 1, panel 8 and the pages the read-through put after it (P7, P8):
 * Little Acorn by the dry well, before the fourth stage. It hums one note,
 * even down the well, and has a card for the one everybody misses.
 * Then the canyon's mouth, where Coach Cocoa lets nobody in alone.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_ACORN: Comic = {
  id: "ch1.acorn",
  place: { before: "c1-t4" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.acorn.title",
  pages: [
    {
      // On the road by the dry well. Mayor Plod comes by, stops, and
      // listens: it doesn't know the note either.
      id: "one-note",
      panels: [
        {
          // Panel 8 · medium · 4.2 s.
          backdrop: "vale-medium",
          width: 1,
          ms: 4200,
          cues: [
            { at: 700, cue: "mm", volume: 1.8 },
            { at: 2700, cue: "mm", volume: 1.8 },
          ],
          // To the well's side of the road.
          camera: {
            from: { x: -11, y: 0, zoom: 1.3 },
            to: { x: -13, y: 0, zoom: 1.36 },
            ms: 4200,
          },
          actors: [
            {
              who: "plod",
              pose: "idle",
              facing: "right",
              walkIn: { from: -20, ms: 2200 },
              moods: [{ at: 2300, mood: "focus" }],
              beats: [{ at: 3300, pose: "blink" }],
              spot: { x: 53, bottom: 17, height: 27 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              spot: { x: 75, bottom: 17, height: 23 },
            },
          ],
          // Up past the camera, and gone.
          sounds: [
            {
              text: "mm~",
              x: 81,
              bottom: 44,
              tilt: -6,
              size: "soft",
              at: 800,
              drift: true,
            },
            {
              text: "mm~",
              // Over the first, not on it.
              x: 82,
              bottom: 60,
              tilt: 5,
              size: "soft",
              at: 2800,
              drift: true,
            },
          ],
          caption: "story.ch1.acorn.oneNote",
          captionAt: 300,
        },
      ],
    },
    {
      // Leaning over the rim, into the dark. Its note goes down; it listens;
      // nothing comes back. (The sea will, up the same well: one-night.)
      id: "dry-well",
      panels: [
        {
          backdrop: "well-dry",
          width: 1,
          ms: 4200,
          cues: [{ at: 600, cue: "mm", volume: 1.8 }],
          camera: {
            from: { x: 0, y: 6, zoom: 1.14 },
            to: { x: 0, y: 4, zoom: 1.2 },
            ms: 4200,
          },
          actors: [
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 1500, mood: "normal" }],
              beats: [{ at: 3000, pose: "blink" }],
              noShadow: "behind a thing",
              spot: { x: 50, bottom: 53, height: 25 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 47,
              bottom: 34,
              tilt: -6,
              size: "soft",
              at: 700,
              drift: "down",
            },
          ],
          caption: "story.ch1.acorn.dryWell",
          captionAt: 300,
        },
      ],
    },
    {
      // Up in the daylight: the card, held as high as it goes.
      id: "card",
      replies: [
        { id: "take", line: "story.ch1.acorn.takeIt" },
        { id: "bite", line: "story.ch1.acorn.bite" },
      ],
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 4600,
          cues: [{ at: 600, cue: "mm" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 4600,
          },
          actors: [
            {
              who: "plod",
              pose: "idle",
              facing: "left",
              spot: { x: 72, bottom: 14, height: 30 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              facing: "left",
              has: { picture: "acorn-card", x: 0, up: 98, width: 74, tilt: -3 },
              spot: { x: 52, bottom: 14, height: 21 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "listening",
              moods: [{ at: 2800, mood: "worried" }],
              facing: "right",
              spot: { x: 22, bottom: 14, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.acorn.card",
              left: 3,
              right: 52,
              top: 7,
              at: 500,
            },
            {
              who: "plod",
              line: "story.ch1.acorn.deliver",
              left: 56,
              right: 3,
              top: 7,
              at: 2800,
            },
          ],
        },
      ],
    },
    {
      // A kind mayor, being exact.
      id: "headbutts",
      after: "bite",
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: 6, y: 0, zoom: 1.3 },
            to: { x: 7, y: 0, zoom: 1.36 },
            ms: 2400,
          },
          actors: [
            {
              who: "plod",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 62, bottom: 17, height: 42 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              facing: "right",
              has: { picture: "acorn-card", x: 0, up: 98, width: 74, tilt: 3 },
              spot: { x: 38, bottom: 17, height: 28 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.acorn.headbutts",
              left: 46,
              right: 6,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Whatever you said, it is yours to carry now.
      id: "for-them",
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 3400,
          cues: [{ at: 500, cue: "mm" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 1, y: 0, zoom: 1.13 },
            ms: 3400,
          },
          actors: [
            {
              who: "plod",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 76, bottom: 16.5, height: 30 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              facing: "left",
              beats: [{ at: 600, pose: "victory" }],
              spot: { x: 55, bottom: 16.5, height: 21 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "gentle",
              facing: "right",
              has: {
                picture: "acorn-card",
                x: 16,
                up: -3,
                width: 46,
                tilt: 4,
                tucked: true,
              },
              spot: { x: 25, bottom: 16.5, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.acorn.forThem",
              left: 46,
              right: 4,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The canyon mouth: a whistle, a paw up.
      id: "stop",
      panels: [
        {
          backdrop: "camp",
          width: 1,
          ms: 4600,
          cues: [{ at: 250, cue: "whistle" }],
          camera: {
            from: { x: -1, y: 0, zoom: 1.05 },
            to: { x: 1, y: 0, zoom: 1.09 },
            ms: 4600,
          },
          props: [
            {
              picture: "camp-whistle",
              spot: { x: 60, bottom: 18.8, height: 9.0 },
              front: true,
            },
          ],
          actors: [
            {
              who: "cocoa",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 2700, mood: "happy" }],
              beats: [{ at: 250, pose: "basic" }],
              spot: { x: 60, bottom: 15, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 600, mood: "listening" }],
              facing: "right",
              walkIn: { from: -14, ms: 1350 },
              spot: { x: 19, bottom: 15, height: 37 },
            },
          ],
          sounds: [
            {
              text: "TWEET!",
              x: 73,
              bottom: 46,
              tilt: 8,
              size: "loud",
              at: 250,
              until: 2300,
            },
          ],
          bubbles: [
            {
              who: "cocoa",
              line: "story.ch1.rule.stop",
              left: 12,
              right: 48,
              top: 8,
              at: 600,
            },
            {
              who: "cocoa",
              line: "story.ch1.rule.show",
              left: 50,
              right: 3,
              top: 8,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // It set off yesterday. A step at a time, all the way across.
      id: "i-am-here",
      panels: [
        {
          backdrop: "camp",
          width: 1,
          ms: 4200,
          cues: [
            { at: 300, cue: "settle", volume: 0.6 },
            { at: 1100, cue: "settle", volume: 0.7 },
            { at: 1900, cue: "settle", volume: 0.8 },
            { at: 2700, cue: "settle" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 4200,
          },
          props: [
            {
              picture: "camp-whistle",
              spot: { x: 41, bottom: 16.6, height: 8.4 },
              front: true,
            },
          ],
          actors: [
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              moods: [{ at: 3400, mood: "gentle" }],
              walkIn: { from: 26, ms: 3000 },
              spot: { x: 64, bottom: 13, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "listening",
              moods: [{ at: 3500, mood: "gentle" }],
              facing: "right",
              spot: { x: 24, bottom: 13, height: 37 },
            },
            {
              who: "cocoa",
              pose: "idle",
              facing: "right",
              spot: { x: 40, bottom: 13, height: 28 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.rule.imHere",
              left: 42,
              right: 4,
              top: 8,
              at: 2600,
            },
          ],
        },
      ],
    },
  ],
};
