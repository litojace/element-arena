/**
 * After stage T2 (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through): deep in the hedge maze, in the light of one
 * lantern, they find a gardener. It isn't the one who fixed the Hum.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** Bramble's best cat, `height` percent tall, and Duskveil's light on it. */
const hedgeCat = (
  x: number,
  bottom: number,
  height: number,
): ComicPanel["props"] =>
  ["gardens-topiary", "gardens-topiary-lit"].map((picture) => ({
    picture,
    spot: { x, bottom, height },
  }));

const bramble = {
  who: "bramble",
  pose: "idle",
  facing: "down",
} satisfies Partial<ComicActor>;

export const CHAPTER_3_GARDENER: Comic = {
  id: "ch3.gardener",
  place: { after: "c3-t2" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.gardener.title",
  pages: [
    {
      // Medium · eye level: its own face back, reading the old note you brought.
      id: "one-in-the-maze",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4200,
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 28, bottom: 14, height: 46 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              mood: "happy",
              emptyHands: true,
              has: {
                picture: "gardens-note",
                x: 8,
                up: -9,
                width: 22,
                tilt: -14,
                tucked: true,
              },
              spot: { x: 60, bottom: 14, height: 48 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              spot: { x: 83, bottom: 14, height: 43 },
            },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.gardener.meAgain",
              left: 40,
              right: 34,
              top: 3,
              at: 500,
            },
            {
              who: "duskveil",
              line: "story.ch3.gardener.oneInTheMaze",
              left: 40,
              right: 20,
              top: 14,
              at: 1700,
            },
          ],
        },
      ],
    },
    {
      // Medium · eye level: black, but for one circle of lantern light.
      id: "stay-in-my-light",
      panels: [
        {
          backdrop: "gardens-lane",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 4000,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 38, bottom: 14, height: 37 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              turns: [{ at: 2700, facing: "right" }],
              spot: { x: 62, bottom: 14, height: 36 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "down",
              spot: { x: 50, bottom: 4, height: 48 },
            },
          ],
          cues: [
            { at: 300, cue: "lanternCreak", volume: 0.7 },
            { at: 3500, cue: "copyGiggle", volume: 0.35 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.gardener.stay",
              left: 14,
              right: 38,
              top: 4,
              at: 600,
            },
            {
              who: "shadopus",
              line: "story.ch3.gardener.evenTheMaze",
              left: 66,
              right: 5,
              top: 21,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // Medium · eye level: a hedge like a cat, and who is asleep under it.
      id: "under-a-cat",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4000,
          props: hedgeCat(66, 15, 78),
          actors: [
            {
              ...bramble,
              asleep: true,
              spot: { x: 52, bottom: 14, height: 32 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              spot: { x: 90, bottom: 14, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 10, bottom: 14, height: 43 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              spot: { x: 29, bottom: 14, height: 42 },
            },
          ],
          cues: [{ at: 300, cue: "snore", volume: 0.4 }],
          sounds: [
            {
              text: "zz",
              x: 55,
              bottom: 41,
              tilt: -8,
              size: "soft",
              at: 500,
            },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.gardener.ask",
              left: 4,
              right: 50,
              top: 5,
              at: 1200,
            },
          ],
        },
      ],
    },
    {
      // Close · low angle: awake, and proud of it.
      id: "i-do-hedges",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4600,
          props: hedgeCat(72, -26, 150),
          actors: [
            {
              ...bramble,
              mood: "happy",
              moods: [{ at: 2600, mood: "normal" }],
              beats: [{ at: 500, pose: "wave" }],
              spot: { x: 38, bottom: 6, height: 47 },
            },
          ],
          bubbles: [
            {
              who: "bramble",
              line: "story.ch3.gardener.hedges",
              left: 3,
              right: 70,
              top: 2,
              at: 500,
            },
            {
              who: "bramble",
              line: "story.ch3.gardener.wheelbarrow",
              left: 28,
              right: 42,
              top: 12,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Medium: its cat, a copy sitting just the same way beside it.
      id: "its-favorite",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -2, zoom: 1.1 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 3500,
          },
          props: hedgeCat(64, 8, 85),
          actors: [
            {
              ...bramble,
              mood: "normal",
              moods: [{ at: 2300, mood: "hurt" }],
              spot: { x: 37, bottom: 6, height: 43 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 8.5, bottom: 13, height: 39 },
            },
            {
              who: "inkpurrCopy",
              noShadow: "a copy",
              pose: "idle",
              facing: "down",
              mood: "happy",
              comes: { at: 2500, ms: 600 },
              spot: { x: 87, bottom: 6, height: 45 },
            },
          ],
          cues: [{ at: 2600, cue: "copyGiggle", volume: 0.6 }],
          bubbles: [
            {
              who: "bramble",
              line: "story.ch3.gardener.forgets",
              // (Well past you: its tail is the next one's.)
              left: 17,
              right: 56,
              top: 1,
              at: 500,
            },
            {
              who: "bramble",
              line: "story.ch3.gardener.favorite",
              left: 42,
              right: 14,
              top: 5,
              at: 2000,
            },
          ],
        },
      ],
    },
  ],
};
