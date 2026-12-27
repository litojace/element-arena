/**
 * After the first tussle (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through): Duskveil says who it is and who all these cats
 * are; then Teahouse Row in the dark (chapter-3.md, panel 4), where nobody
 * can find their own door and one of the rocks was never a rock.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The rock by the path, and where Shadopus gets up out of it. */
const ROCK = { x: 82, bottom: 15, height: 23 };
const SPROING = 4000;

export const CHAPTER_3_ROW: Comic = {
  id: "ch3.row",
  place: { after: "c3-t1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.row.title",
  pages: [
    {
      // Close · eye level: it has seen who is scarier.
      id: "okay",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 3000,
          actors: [
            {
              who: "duskveil",
              pose: "sit",
              facing: "down",
              mood: "dizzy",
              moods: [{ at: 1100, mood: "happy" }],
              spot: { x: 34, bottom: 14, height: 54 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 74, bottom: 14, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.row.okay",
              left: 5,
              right: 45,
              top: 5,
              at: 900,
            },
          ],
        },
      ],
    },
    {
      // Medium · eye level: a row of grins, and it points at them.
      id: "just-one-cat",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 5200,
          props: [
            {
              picture: "gardens-hedge",
              spot: { x: 74, bottom: 11.3, height: 48.7 },
            },
            {
              picture: "gardens-hedge-lit",
              spot: { x: 74, bottom: 11.3, height: 48.7 },
            },
          ],
          actors: [
            ...(
              [
                [62, 24, "right"],
                [72, 21, "down"],
                [82, 25, "down"],
                [92.5, 22, "left"],
              ] as const
            ).map(([x, height, facing]): ComicActor => ({
              who: "inkpurrCopy",
              pose: "idle",
              facing,
              mood: "happy",
              noShadow: "a copy",
              spot: { x, bottom: 56, height },
            })),
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 1000, pose: "basic" }],
              spot: { x: 34, bottom: 14, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 13, bottom: 14, height: 36 },
            },
          ],
          cues: [
            { at: 700, cue: "copyGiggle", volume: 0.6 },
            { at: 3900, cue: "copyGiggle", volume: 0.5, semitones: 3 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.row.oneCat",
              left: 3,
              right: 44,
              top: 2,
              at: 1000,
            },
            {
              who: "duskveil",
              line: "story.ch3.row.findIt",
              left: 3,
              right: 44,
              top: 14,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      id: "wrong-door",
      panels: [
        {
          // Panel 4 · medium, drifting right · eye level · 6 s.
          backdrop: "gardens-row-lamp",
          width: 1,
          ms: 7000,
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -2, y: 0, zoom: 1.05 },
            ms: 4500,
          },
          props: [
            {
              picture: "gardens-rock-ink",
              spot: ROCK,
              until: SPROING,
              over: 120,
              always: true,
            },
            // The stone goes from over it: that was no stone. With Reduce
            // motion too, or "Was I that rock?" has no rock.
            {
              picture: "gardens-rock",
              spot: ROCK,
              until: 3150,
              over: 800,
              always: true,
            },
          ],
          puffs: [
            { of: "dust", x: 82, bottom: 16, size: 24, at: SPROING, ms: 700 },
          ],
          actors: [
            {
              who: "duskveil",
              pose: "sit",
              facing: "down",
              emptyHands: true,
              mood: "dizzy",
              moods: [{ at: 300, mood: "happy" }],
              spot: { x: 12, bottom: 14, height: 37 },
            },
            {
              // It knocks, politely, on a hedge.
              who: "ash",
              pose: "idle",
              facing: "left",
              beats: [{ at: 1750, pose: "wave" }],
              spot: { x: 47, bottom: 14, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              beats: [{ at: SPROING + 80, pose: "hurt" }],
              begins: { x: 4 },
              legs: [{ at: SPROING + 80, ms: 420, to: { x: 0 }, leap: 14 }],
              spot: { x: 61, bottom: 14, height: 32 },
            },
            {
              who: "shadopus",
              pose: "idle",
              mood: "happy",
              facing: "down",
              comes: { at: SPROING - 60, ms: 120 },
              rise: { at: SPROING, ms: 320 },
              spot: { x: 82, bottom: 14, height: 30 },
            },
          ],
          sounds: [
            {
              text: "tok tok",
              x: 23,
              bottom: 41,
              tilt: -8,
              size: "soft",
              at: 1800,
              until: 2600,
            },
            {
              text: "sproing",
              x: 67,
              bottom: 44,
              tilt: 7,
              size: "soft",
              at: SPROING,
              until: 4800,
            },
          ],
          cues: [
            { at: 1800, cue: "knockLeaves" },
            { at: SPROING, cue: "wetPop" },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.row.moved",
              left: 2,
              right: 66,
              top: 4,
              at: 600,
            },
            {
              who: "ash",
              line: "story.ch3.row.thisOne",
              left: 37,
              right: 39,
              top: 10,
              at: 2200,
            },
            {
              who: "shadopus",
              line: "story.ch3.row.heardOfYou",
              left: 64,
              right: 2,
              top: 10,
              at: 4400,
            },
            {
              who: "shadopus",
              line: "quips.shadopus.rock",
              left: 64,
              right: 2,
              top: 28,
              at: 5900,
            },
          ],
        },
      ],
    },
    {
      // Close · eye level: who that was, and what the copies are up to.
      id: "swapped-faces",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4200,
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "down",
              mood: "happy",
              beats: [{ at: 600, pose: "wave" }],
              spot: { x: 30, bottom: 14, height: 43 },
            },
            {
              // Behind it, trying your face on for size.
              who: "you",
              pose: "idle",
              facing: "left",
              copy: true,
              noShadow: "a copy",
              comes: { at: 2500, ms: 700 },
              spot: { x: 89, bottom: 14, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              turns: [{ at: 3300, facing: "right" }],
              spot: { x: 68, bottom: 14, height: 48 },
            },
          ],
          cues: [{ at: 2500, cue: "copyGiggle", volume: 0.7 }],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.row.witnesses",
              left: 3,
              right: 48,
              top: 3,
              at: 500,
            },
            {
              who: "shadopus",
              line: "story.ch3.row.game",
              left: 3,
              right: 48,
              top: 16,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // Wide · eye level: three of them, in three borrowed faces. Your turn.
      id: "win-them-back",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 3600,
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 14, bottom: 14, height: 41 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 33, bottom: 14, height: 44 },
            },
            ...(
              [
                ["duskveil", 62, 45, 300],
                ["shadopus", 77, 42, 600],
                ["mystowl", 91, 43, 900],
              ] as const
            ).map(([who, x, height, at]): ComicActor => ({
              who,
              pose: "idle",
              facing: "left",
              mood: "happy",
              copy: true,
              noShadow: "a copy",
              comes: { at, ms: 400 },
              spot: { x, bottom: 14, height },
            })),
          ],
          cues: [
            { at: 300, cue: "pops", volume: 0.7 },
            { at: 1000, cue: "copyGiggle", volume: 0.6 },
          ],
          bubbles: [
            {
              // The real one.
              who: "shadopus",
              from: 0,
              line: "story.ch3.row.winThemBack",
              left: 6,
              right: 56,
              top: 4,
              at: 1500,
            },
          ],
        },
      ],
    },
  ],
};
