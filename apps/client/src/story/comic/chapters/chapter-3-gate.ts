/**
 * Either side of stage T7 (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through): at the Lantern Yard's gate stands an Echo with
 * Duskveil's face, enormous, and it is everything Duskveil wants to be. It
 * has been in Inkpurr's dark so long that the dark lends it hands.
 */
import type { Comic, ComicActor } from "../comic-types";

/** In the gate, filling it: its Echo. */
const scaryOne = {
  who: "duskveil",
  pose: "idle",
  facing: "down",
  mood: "focus",
  echo: true,
  spot: { x: 50, bottom: 27, height: 66 },
} satisfies ComicActor;

export const CHAPTER_3_GATE: Comic = {
  id: "ch3.gate",
  place: { before: "c3-t7" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.gate.title",
  pages: [
    {
      // Medium · eye level: down from the roof, and where to.
      id: "where-it-began",
      panels: [
        {
          backdrop: "gardens-row-window",
          width: 1,
          ms: 5000,
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 700, pose: "basic" }],
              spot: { x: 27, bottom: 14, height: 37 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              turns: [{ at: 3100, facing: "right" }],
              spot: { x: 50, bottom: 14, height: 38 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              mood: "normal",
              moods: [{ at: 2700, mood: "focus" }],
              spot: { x: 74, bottom: 14, height: 40 },
            },
          ],
          cues: [{ at: 2700, cue: "lanternCreak", volume: 0.7 }],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.gate.darkFirst",
              left: 6,
              right: 54,
              top: 4,
              at: 600,
            },
            {
              who: "duskveil",
              line: "story.ch3.gate.bringMyLight",
              left: 60,
              right: 6,
              top: 8,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Wide · low angle: small us, and what stands in the gate.
      id: "it-is-scary",
      panels: [
        {
          backdrop: "gardens-gate",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 3000,
          },
          actors: [
            { ...scaryOne, comes: { at: 200, ms: 900 } },
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              moods: [{ at: 1000, mood: "hurt" }],
              mood: "normal",
              spot: { x: 26, bottom: 15.5, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 12, bottom: 15.5, height: 30 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              spot: { x: 82, bottom: 15.5, height: 29 },
            },
          ],
          cues: [{ at: 200, cue: "whoosh", semitones: -7 }],
          bubbles: [
            {
              // The small one.
              who: "duskveil",
              from: 1,
              line: "story.ch3.gate.isScary",
              left: 3,
              right: 60,
              top: 12,
              at: 1300,
            },
          ],
        },
      ],
    },
    {
      // The same gate, nearer: the floor goes dark in squares; hands.
      id: "it-grew-hands",
      panels: [
        {
          backdrop: "gardens-gate-hands",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: -3, zoom: 1.12 },
            ms: 3200,
          },
          // On bright squares: each foot's is one at every panel shape.
          actors: [
            {
              ...scaryOne,
              beats: [{ at: 700, pose: "skill0" }],
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 25, bottom: 15, height: 32 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 10.8, bottom: 15, height: 29.5 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              // A row nearer than Duskveil: room over its head for two lines.
              spot: { x: 85, bottom: 5, height: 31 },
            },
          ],
          cues: [
            { at: 700, cue: "puff", semitones: -5 },
            { at: 1500, cue: "wetPop", semitones: -5 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.gate.hands",
              left: 55,
              right: 3,
              top: 4,
              at: 1900,
            },
            {
              who: "shadopus",
              line: "story.ch3.gate.doesntAsk",
              left: 55,
              right: 3,
              top: 23,
              at: 3500,
            },
          ],
        },
      ],
    },
    {
      // Medium: scared, and holding it up anyway.
      id: "ill-hold-the-lantern",
      panels: [
        {
          backdrop: "gardens-gate-dark",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 12, y: -11, zoom: 1.27 },
            to: { x: 12, y: -11, zoom: 1.32 },
            ms: 3000,
          },
          actors: [
            { ...scaryOne, spot: { x: 61, bottom: 27, height: 60 } },
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              moods: [{ at: 1100, mood: "focus" }],
              spot: { x: 46, bottom: 15, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 25, bottom: 15, height: 39 },
            },
          ],
          cues: [
            { at: 900, cue: "lanternCreak", volume: 0.8 },
            { at: 1100, cue: "flame", volume: 0.7 },
          ],
          bubbles: [
            {
              // The small one.
              who: "duskveil",
              from: 1,
              line: "story.ch3.gate.lantern",
              left: 24,
              right: 44,
              top: 8,
              at: 1200,
            },
          ],
        },
      ],
    },
  ],
};

/** T7 won: its reaction, and a friend who saw. */
export const CHAPTER_3_GATE_HELD: Comic = {
  id: "ch3.gate-held",
  place: { after: "c3-t7" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.gate.heldTitle",
  pages: [
    {
      // Medium · eye level: the gate stands open behind them.
      id: "the-whole-time",
      panels: [
        {
          backdrop: "gardens-gate",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: -2, zoom: 1.12 },
            to: { x: 0, y: -4, zoom: 1.2 },
            ms: 4000,
          },
          actors: [
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 38, bottom: 15, height: 45 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2300, mood: "happy" }],
              mood: "normal",
              spot: { x: 63, bottom: 15, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 21, bottom: 15, height: 43 },
            },
          ],
          cues: [{ at: 300, cue: "lanternCreak", volume: 0.6 }],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.gate.didntRun",
              left: 12,
              right: 46,
              top: 7,
              at: 500,
            },
            {
              who: "shadopus",
              line: "story.ch3.gate.proud",
              left: 57,
              right: 10,
              top: 17,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
