/**
 * Chapter 3, panels 14 and 15 of docs/story/chapter-3.md on
 * claude/story-design, its last: Mystowl sees something in its tea; a yawn
 * rolls in from the north and nobody finishes a sentence. Then what comes
 * next. (What Mystowl sees is never drawn, and its light is the lamp's
 * amber, never green.)
 */
import type { Comic, ComicActor } from "../comic-types";

const mystowl: ComicActor = {
  who: "mystowl",
  pose: "idle",
  facing: "down",
  noShadow: true,
  spot: { x: 50, bottom: -22, height: 92 },
};

/** Somebody outside, small in the doorway: they can't hear a thing. */
const outside = (
  who: ComicActor["who"],
  facing: ComicActor["facing"],
  x: number,
  height: number,
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  mood: "happy",
  noShadow: true,
  spot: { x, bottom: 29, height },
});

/** Somebody in the street who nods off on their feet, `at` ms on. */
const drowsy = (
  who: ComicActor["who"],
  facing: ComicActor["facing"],
  at: number,
  spot: ComicActor["spot"],
): ComicActor => ({ who, pose: "idle", facing, asleep: { at }, spot });

export const CHAPTER_3_YAWN: Comic = {
  id: "ch3.yawn",
  place: { after: "c3-t8" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.yawn.title",
  pages: [
    {
      // Panel 14 · wide first: an empty teahouse, everybody else outside.
      id: "alone",
      panels: [
        {
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 3000,
          },
          props: [
            {
              picture: "gardens-table",
              front: true,
              spot: { x: 46, bottom: 5, height: 30 },
            },
          ],
          actors: [
            outside("duskveil", "right", 77.5, 19),
            outside("glim", "left", 81.5, 11),
            outside("shadopus", "left", 85, 17),
            {
              who: "mystowl",
              pose: "idle",
              facing: "down",
              asleep: true,
              spot: { x: 46, bottom: 20, height: 45 },
            },
          ],
          cues: [{ at: 900, cue: "cup", volume: 0.6 }],
        },
      ],
    },
    {
      // Its cup from above; then what it makes of what is in it.
      id: "in-its-cup",
      panels: [
        {
          backdrop: "gardens-cup",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1.3 },
            ms: 1500,
          },
          actors: [],
        },
        {
          backdrop: "gardens-teahouse-close",
          width: 1,
          ms: 2400,
          actors: [mystowl],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch3.yawn.thereYouAre",
              left: 6,
              right: 6,
              top: 4,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      id: "not-yet",
      panels: [
        {
          backdrop: "gardens-cup-tips",
          width: 1,
          ms: 1600,
          actors: [],
          cues: [
            { at: 400, cue: "cup", semitones: -3 },
            { at: 1100, cue: "drip" },
          ],
        },
        {
          // Its eyes, wide open now.
          backdrop: "gardens-teahouse-close",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: 0, y: 4, zoom: 1.12 },
            to: { x: 0, y: 4, zoom: 1.2 },
            ms: 1500,
          },
          actors: [mystowl],
          cues: [{ at: 300, cue: "drip", volume: 0.7, semitones: -2 }],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch3.yawn.notYet",
              left: 6,
              right: 6,
              top: 4,
              at: 900,
            },
          ],
        },
      ],
    },
    {
      // Panel 15 · wide · eye level · 5.5 s.
      id: "nobody-finished",
      panels: [
        {
          backdrop: "gardens-row-dusk",
          element: "psychic",
          width: 1,
          ms: 5800,
          props: [
            {
              picture: "gardens-yawn",
              front: true,
              soft: true,
              spot: { x: 104, bottom: 24, height: 84 },
              at: 600,
              over: 700,
              until: 3600,
              slide: { from: { x: -120, y: 0 }, at: 600, ms: 3800 },
            },
          ],
          actors: [
            // Its paw at its actual door.
            drowsy("ash", "left", 1500, { x: 20, bottom: 20, height: 24 }),
            drowsy("oldPlum", "down", 1900, { x: 32, bottom: 18, height: 25 }),
            drowsy("matcha", "left", 2300, { x: 43, bottom: 16, height: 23 }),
            drowsy("glim", "left", 2900, { x: 80, bottom: 17, height: 22 }),
            drowsy("wickLit", "left", 3300, { x: 91, bottom: 20, height: 26 }),
            {
              ...drowsy("duskveil", "right", 2700, {
                x: 69,
                bottom: 14,
                height: 36,
              }),
              beats: [{ at: 700, pose: "basic" }],
            },
            {
              // Last of all.
              ...drowsy("you", "down", 4800, {
                x: 55,
                bottom: 13,
                height: 37,
              }),
              tag: true,
            },
          ],
          sounds: [
            {
              text: "HWAAAAAHM",
              x: 8,
              bottom: 80,
              tilt: -4,
              size: "loud",
              tinted: true,
              at: 600,
              until: 3200,
            },
          ],
          cues: [
            { at: 500, cue: "yawn" },
            { at: 3500, cue: "snore", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "matcha",
              line: "story.ch3.yawn.tea",
              left: 30,
              right: 46,
              top: 26,
              at: 1300,
            },
            {
              who: "duskveil",
              line: "story.ch3.yawn.bo",
              left: 62,
              right: 20,
              top: 22,
              at: 1900,
            },
          ],
          caption: "story.ch3.yawn.sentence",
          captionAt: 4000,
        },
      ],
    },
    {
      // What comes next: chapter 4's Keeper, only its shape.
      id: "next",
      panels: [
        {
          backdrop: "close",
          element: "psychic",
          width: 1,
          ms: 2500,
          cues: [{ at: 200, cue: "snore", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2500,
          },
          props: [
            {
              picture: "snoozaku-shape",
              spot: { x: 50, bottom: 6, height: 72 },
            },
          ],
          actors: [],
          caption: "story.ch3.yawn.next",
          captionAt: 500,
        },
      ],
    },
  ],
};
