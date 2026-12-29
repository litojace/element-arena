/**
 * Chapter 3, panels 8 and 9 of docs/story/chapter-3.md on
 * claude/story-design: inside the Lantern Yard's gate, before its Keeper.
 * All of Inkpurr says one sentence between them; Duskveil tries once more.
 */
import type { Comic, ComicActor } from "../comic-types";

/** One of Inkpurr. No shadow under any of them: nobody has seen it yet. */
const inkpurr = {
  who: "inkpurr",
  pose: "idle",
  mood: "happy",
  noShadow: "a copy",
} satisfies Partial<ComicActor>;

/** You and your friends from behind, looking up at them. */
const fromBehind = { pose: "idle", facing: "up" } satisfies Partial<ComicActor>;

export const CHAPTER_3_YARD: Comic = {
  id: "ch3.yard",
  place: { before: "c3-t8" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.yard.title",
  pages: [
    {
      id: "welcome",
      panels: [
        {
          // Panel 8 · full width · low angle · 5 s.
          backdrop: "gardens-yard-crowd",
          width: 1,
          ms: 5400,
          camera: {
            from: { x: 0, y: 8, zoom: 1.5 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 2500,
          },
          actors: [
            {
              ...inkpurr,
              facing: "right",
              spot: { x: 23, bottom: 20, height: 25 },
            },
            {
              ...inkpurr,
              facing: "right",
              spot: { x: 37, bottom: 27, height: 17 },
            },
            {
              ...inkpurr,
              facing: "left",
              spot: { x: 76, bottom: 20, height: 25 },
            },
            // One more in the middle, nearer: so it is bigger.
            {
              ...inkpurr,
              facing: "down",
              spot: { x: 54, bottom: 9, height: 38 },
            },
            {
              ...fromBehind,
              who: "you",
              spot: { x: 33.5, bottom: -7, height: 34 },
            },
            {
              ...fromBehind,
              who: "duskveil",
              spot: { x: 43.5, bottom: -7, height: 34 },
            },
            {
              ...fromBehind,
              who: "shadopus",
              spot: { x: 67, bottom: -7, height: 32 },
            },
          ],
          sounds: [
            {
              text: "purrr",
              x: 41,
              bottom: 63,
              tilt: -4,
              size: "loud",
              tinted: true,
              at: 1000,
              until: 2500,
            },
          ],
          cues: [{ at: 900, cue: "purrs" }],
          bubbles: [
            {
              who: "inkpurr",
              from: 0,
              line: "story.ch3.yard.welcome",
              left: 4,
              right: 74,
              top: 17,
              at: 2600,
            },
            {
              who: "inkpurr",
              from: 1,
              line: "story.ch3.yard.toThe",
              // (Over its own cat, not over you.)
              left: 29,
              right: 50,
              top: 27,
              at: 3200,
            },
            {
              who: "inkpurr",
              from: 3,
              line: "story.ch3.yard.name",
              left: 44,
              right: 32,
              top: 9,
              at: 3800,
            },
            {
              who: "inkpurr",
              from: 2,
              line: "story.ch3.yard.whichOne",
              left: 70,
              right: 2,
              top: 15,
              at: 4400,
            },
          ],
        },
      ],
    },
    {
      // Close · from in front of you: what to do about it, very quietly.
      id: "shine-the-light",
      panels: [
        {
          backdrop: "gardens-yard-crowd",
          width: 1,
          ms: 6200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.24 },
            to: { x: 0, y: 0, zoom: 1.24 },
            ms: 3600,
          },
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 35, bottom: 21.5, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              turns: [{ at: 2900, facing: "right" }],
              spot: { x: 53, bottom: 21.5, height: 37 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 3200, pose: "basic" }],
              spot: { x: 70, bottom: 21.5, height: 38 },
            },
          ],
          cues: [{ at: 3200, cue: "lanternCreak", volume: 0.7 }],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.yard.shineTheLight",
              voice: "whisper",
              left: 14,
              right: 48,
              top: 10,
              at: 500,
            },
            {
              // Why the Yard is lit, and what its Keeper's last phase does.
              who: "duskveil",
              line: "story.ch3.yard.litWhatICould",
              voice: "whisper",
              left: 58,
              right: 4,
              top: 10,
              at: 3100,
            },
          ],
        },
      ],
    },
    {
      id: "boo",
      panels: [
        {
          // Panel 9 · medium · eye level · 3.5 s.
          backdrop: "gardens-yard-crowd",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 0, y: -9, zoom: 1.24 },
            to: { x: 0, y: -9, zoom: 1.24 },
            ms: 3000,
          },
          actors: [
            {
              // At the edge; then it isn't.
              who: "shadopus",
              pose: "idle",
              facing: "right",
              leaves: { at: 2600, ms: 700, inStills: true },
              spot: { x: 19, bottom: 12, height: 40 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 400, pose: "basic" }],
              moods: [{ at: 2300, mood: "hurt" }],
              spot: { x: 40, bottom: 12, height: 50 },
            },
            {
              ...inkpurr,
              facing: "left",
              spot: { x: 64, bottom: 12, height: 33 },
            },
            {
              ...inkpurr,
              facing: "left",
              spot: { x: 81, bottom: 12, height: 33 },
            },
          ],
          cues: [
            { at: 300, cue: "lanternCreak" },
            { at: 400, cue: "boo", volume: 0.7 },
            { at: 1900, cue: "aww" },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.yard.boo",
              left: 24,
              right: 56,
              top: 10,
              at: 1000,
            },
            {
              who: "inkpurr",
              from: 2,
              line: "story.ch3.yard.aww",
              left: 56,
              right: 12,
              top: 12,
              at: 2000,
            },
          ],
        },
      ],
    },
  ],
};
