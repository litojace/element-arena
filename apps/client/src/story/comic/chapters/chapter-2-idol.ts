/** Chapter 2 before its Keeper (T8): panel 10, Tidelotl in full. */
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor, PictureProp } from "../comic-types";
import { chapter2 } from "./chapter-2";
import { fallingSplash } from "./chapter-2-splash";

/** On its idol's steps, the idol's castle behind its own. */
const TIDELOTL_AT = { x: 55, bottom: 15, height: 49 } as const;

/** The three of you at the foot of the frame, backs to us, Tidefin first. */
const TINY: ComicActor[] = [
  {
    who: "glacelle",
    pose: "idle",
    facing: "up",
    spot: { x: 9, bottom: ROW.throne, height: 31 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "up",
    spot: { x: 20, bottom: ROW.throne, height: 30 },
  },
  {
    who: "tidefin",
    pose: "idle",
    facing: "up",
    spot: { x: 34, bottom: ROW.throne, height: 32 },
  },
];

/** The king, arms down, squinting at the three of you. */
const SQUINTING: ComicActor = {
  who: "tidelotl",
  pose: "idle",
  facing: "down",
  light: 1,
  mood: "focus",
  spot: TIDELOTL_AT,
};

/** A wave that rises behind the king, `height` tall. */
const wave = (x: number, height: number): PictureProp => ({
  picture: "shallows-wave",
  spot: { x, bottom: 19, height },
  at: 2900,
  over: 300,
  grow: {
    from: { x: 0.9, y: 0.1 },
    about: { x, y: 90 },
    at: 2900,
    ms: 1300,
  },
});

/**
 * The water it surges out of: high and wide enough to hide all of it, so it
 * is there when the water falls.
 */
const SPLASH = fallingSplash({
  spot: {
    x: TIDELOTL_AT.x,
    bottom: TIDELOTL_AT.bottom - 3,
    height: 82,
  },
  at: 560,
  rises: 500,
  dropsAt: 1160,
  falls: 640,
  narrow: 0.7,
  over: 260,
});

export const CHAPTER_2_IDOL = chapter2("idol", { before: "c2-t8" }, [
  {
    // Panel 10 · full width · low angle · 7 s, over two pages.
    id: "halt",
    panels: [
      {
        backdrop: "shallows-throne",
        width: 1,
        ms: 5200,
        cues: [
          { at: 600, cue: "greatSplash" },
          { at: 2000, cue: "fanfare" },
        ],
        // Back from the pearl on its brow to all of it.
        camera: {
          from: { x: -4, y: 3, zoom: 1.5 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 2600,
        },
        shake: { at: 800, strength: "strong" },
        props: [SPLASH],
        actors: [
          {
            who: "tidelotl",
            pose: "idle",
            facing: "down",
            moods: [{ at: 1900, mood: "determined" }],
            light: 1,
            comes: { at: 1050, ms: 200 },
            holds: [{ at: 2100, pose: "victory" }],
            spot: TIDELOTL_AT,
          },
          ...TINY,
        ],
        sounds: [
          {
            text: "SPLASH",
            x: 76,
            bottom: 40,
            tilt: 8,
            size: "loud",
            at: 800,
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.idol.halt",
            voice: "shout",
            left: 4,
            right: 74,
            top: 4,
            at: 2400,
          },
          {
            who: "tidelotl",
            line: "story.ch2.idol.out",
            left: 22,
            right: 52,
            top: 20,
            at: 3600,
          },
        ],
      },
    ],
  },
  {
    id: "familiar",
    panels: [
      {
        backdrop: "shallows-throne",
        width: 1,
        ms: 2400,
        cues: [{ at: 300, cue: "longBubble" }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: [
          {
            // It stops, arms still up, and leans down to squint.
            ...SQUINTING,
            pose: "victory",
            mood: "determined",
            moods: [{ at: 300, mood: "focus" }],
            beats: [{ at: 400, pose: "blink" }],
            holds: [{ at: 1100, pose: "idle" }],
          },
          ...TINY,
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.idol.familiar",
            // Down over its own head: any higher and the idol says it.
            left: 45,
            right: 4,
            top: 22,
            at: 700,
          },
        ],
      },
    ],
  },
  {
    // The answer, from the left: a page of its own, so it is read second.
    id: "not-related",
    panels: [
      {
        backdrop: "shallows-throne",
        width: 1,
        ms: 2000,
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: [
          { ...SQUINTING, beats: [{ at: 1200, pose: "blink" }] },
          ...TINY,
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.notRelated",
            left: 12,
            right: 52,
            top: 34,
            at: 300,
          },
        ],
      },
    ],
  },
  {
    // Nobody leaves; so it is the king's waves, one up on either side of it.
    id: "my-waves",
    panels: [
      {
        backdrop: "shallows-throne",
        width: 1,
        ms: 6000,
        cues: [
          { at: 2900, cue: "wave" },
          { at: 3300, cue: "fanfare" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.05 },
          ms: 5000,
        },
        shake: { at: 3400, strength: "light" },
        props: [wave(27, 66), wave(84, 74)],
        actors: [
          {
            who: "tidelotl",
            pose: "idle",
            facing: "down",
            mood: "focus",
            moods: [
              { at: 700, mood: "surprised" },
              { at: 2800, mood: "determined" },
            ],
            light: 1,
            holds: [{ at: 2800, pose: "victory" }],
            spot: TIDELOTL_AT,
          },
          ...TINY,
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.idol.tellUs",
            left: 6,
            right: 58,
            top: 34,
            at: 500,
          },
          {
            who: "tidelotl",
            line: "story.ch2.idol.myWaves",
            left: 40,
            right: 4,
            top: 6,
            at: 3000,
          },
        ],
      },
    ],
  },
]);
