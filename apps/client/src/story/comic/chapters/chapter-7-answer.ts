/**
 * Chapter 7's end, panels 11 to 18 of docs/story/chapter-7.md on
 * claude/story-design: three strikes in one moment, what the Twins were
 * pulling at, their note, and the one that answers it. Then back.
 */
import type { Comic, ComicActor } from "../comic-types";
import { HUM_BEFORE_THE_ANSWER } from "../cues/notes";

/** The Twins over the Ring, side by side at last, the ribbon slack. */
const TOGETHER: ComicActor[] = [
  {
    who: "ribbon",
    pose: "idle",
    mood: "happy",
    noShadow: true,
    spot: { x: 50, bottom: 40, height: 11, width: 15 },
  },
  {
    who: "fizz",
    pose: "idle",
    mood: "happy",
    noShadow: true,
    spot: { x: 41, bottom: 37, height: 26 },
  },
  {
    who: "crackle",
    pose: "idle",
    noShadow: true,
    spot: { x: 59, bottom: 37, height: 26 },
  },
];

export const CHAPTER_7_ANSWER: Comic = {
  id: "ch7.answer",
  place: { after: "c7-t8" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.answer.title",
  pages: [
    {
      // Panel 11 · split in three · 4 s: one instant, no words.
      id: "same-moment",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 4000,
          // "One note, from two throats, together."
          cues: [{ at: 300, cue: "twoThroats" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 100,
          },
          props: [
            {
              picture: "split-gutter",
              front: true,
              spot: { x: 34, bottom: -3, height: 106 },
            },
            {
              picture: "split-gutter",
              front: true,
              spot: { x: 67, bottom: -3, height: 106 },
            },
          ],
          actors: [
            {
              who: "fizz",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              tilt: 10,
              spot: { x: 25, bottom: 40, height: 46 },
            },
            {
              who: "you",
              pose: "basic",
              at: 0.3,
              facing: "right",
              mood: "focus",

              beats: [{ at: 60, pose: "basic" }],
              spot: { x: 11, bottom: -6, height: 62 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              tilt: 10,
              spot: { x: 58, bottom: 42, height: 44 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: true,
              spot: { x: 40.5, bottom: -6, height: 46 },
            },
            {
              who: "coilemur",
              pose: "basic",
              at: 0.3,
              facing: "right",
              mood: "focus",
              noShadow: true,
              beats: [{ at: 60, pose: "basic" }],
              spot: { x: 50, bottom: -6, height: 54 },
            },
            {
              who: "ribbon",
              pose: "idle",
              light: 1,
              noShadow: true,
              spot: { x: 84.4, bottom: 46, height: 13, width: 34 },
            },
          ],
          sounds: [
            {
              text: "DING",
              x: 77,
              bottom: 16,
              tilt: -3,
              size: "loud",
              at: 300,
            },
          ],
        },
      ],
    },
    {
      // Panel 12 · wide · 6 s · the quiet panel: no joke, no lettering.
      id: "not-apart",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 6000,
          cues: [{ at: 200, cue: "rainEnds" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 6000,
          },
          actors: [
            ...TOGETHER,
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "up",
              spot: { x: 33, bottom: 14, height: 22 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 51, bottom: 14, height: 22 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 61, bottom: 14, height: 19.5 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.notApart",
              left: 3,
              right: 54,
              top: 7,
              at: 1200,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.nextNote",
              left: 48,
              right: 3,
              top: 7,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Panel 13 · nose to nose again, and it doesn't hurt anyone. Fizz's
      // last word has a panel of its own, so it is read last.
      id: "rang-first",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 0.64,
          ms: 2700,
          cues: [
            { at: 300, cue: "muffled", volume: 0.6 },
            { at: 1500, cue: "grumble", volume: 0.3 },
          ],
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              spot: { x: 50, bottom: 10, height: 24, width: 44 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: true,
              spot: { x: 27, bottom: 4, height: 56 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              noShadow: true,
              spot: { x: 73, bottom: 4, height: 56 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.rangFirst",
              left: 3,
              right: 47,
              top: 7,
              at: 400,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.didNot",
              left: 57,
              right: 4,
              top: 7,
              at: 1600,
            },
          ],
        },
        {
          backdrop: "ring-clear-close",
          width: 0.36,
          ms: 1800,
          cues: [{ at: 200, cue: "muffled", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 400,
          },
          actors: [
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: true,
              spot: { x: 48, bottom: -14, height: 82 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.didSo",
              left: 8,
              right: 8,
              top: 7,
              at: 200,
            },
          ],
        },
      ],
    },
    {
      // And in front of them, a tail that has let go.
      id: "good-here",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 4600,
          cues: [{ at: 300, cue: "powerDown", volume: 0.4 }],
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              noShadow: true,
              spot: { x: 62, bottom: 4, height: 54 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              noShadow: true,
              spot: { x: 38, bottom: 4, height: 60 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.answer.goNow",
              left: 6,
              right: 52,
              top: 8,
              at: 900,
            },
            {
              who: "voltkit",
              line: "story.ch7.answer.goodHere",
              left: 52,
              right: 4,
              top: 14,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Panel 14 · close · 5 s · the clue, from a Fizz that doesn't shout.
      id: "answering",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 1, y: 0, zoom: 1.06 },
            ms: 5000,
          },
          actors: [
            {
              who: "crackle",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              spot: { x: 84, bottom: 14, height: 40 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              spot: { x: 34, bottom: 3, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.answer.keepsAnswering",
              left: 14,
              right: 22,
              top: 8,
              at: 600,
            },
            {
              who: "fizz",
              line: "story.ch7.answer.off",
              left: 14,
              right: 22,
              top: 34,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Panel 15 · establishing · 9 s: both halves lit, then the note.
      id: "note",
      panels: [
        {
          backdrop: "coilworks-wide-whole",
          width: 1,
          ms: 9000,
          // "The band, in time at last; one clean note, held, and held."
          cues: [
            { at: 600, cue: "band" },
            { at: 5400, cue: "keeperNote", semitones: 11 },
          ],
          camera: {
            from: { x: -4, y: 5, zoom: 1.24 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 4000,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              noShadow: true,
              spot: { x: 59, bottom: 78.5, height: 2 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              noShadow: true,
              spot: { x: 55.6, bottom: 74, height: 11.5 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              noShadow: true,
              spot: { x: 62.4, bottom: 74, height: 11.5 },
            },
          ],
          sounds: [
            {
              text: { line: "story.ch7.answer.note" },
              x: 36,
              bottom: 68,
              tilt: -4,
              size: "loud",
              at: 5400,
            },
            {
              text: "…",
              x: 47,
              bottom: 68,
              tilt: 0,
              size: "soft",
              at: 7600,
            },
          ],
          caption: "story.ch7.answer.bothHalves",
          captionAt: 1400,
        },
      ],
    },
    {
      // Panel 15a · in the dark · 8 s: no words.
      id: "in-the-dark",
      panels: [
        {
          backdrop: "black",
          width: 1,
          ms: 8000,
          // The held note, a breath, and one small voice, off, and brave.
          cues: [
            { at: 300, cue: "keeperNote", semitones: 11, volume: 0.35 },
            {
              at: 2800,
              cue: "mm",
              cutAfter: 250,
              volume: HUM_BEFORE_THE_ANSWER,
            },
            { at: 4200, cue: "mm", volume: HUM_BEFORE_THE_ANSWER },
            { at: 5400, cue: "answer" },
          ],
          actors: [],
          sounds: [
            {
              text: { line: "story.ch7.answer.note" },
              x: 46.5,
              bottom: 84,
              tilt: 0,
              size: "soft",
              at: 300,
            },
            {
              text: "m",
              x: 48.5,
              bottom: 38,
              tilt: 0,
              size: "soft",
              at: 2800,
              until: 3300,
            },
            {
              text: "mm~",
              x: 46.5,
              bottom: 38,
              tilt: -3,
              size: "soft",
              at: 4200,
              until: 5200,
            },
            {
              text: "hmmmm…",
              x: 38,
              bottom: 56,
              tilt: -7,
              size: "loud",
              at: 5400,
            },
          ],
        },
      ],
    },
    {
      // Panel 16 · everyone has stopped, and turns the other way.
      id: "wasnt-it",
      panels: [
        {
          backdrop: "ring-silent",
          width: 1,
          ms: 4400,
          cues: [{ at: 500, cue: "answerFar" }],
          actors: [
            ...TOGETHER.map((a) =>
              a.who === "ribbon" ? a : { ...a, mood: "focus" as const },
            ),
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 38, bottom: 16, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 49, bottom: 16, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 59, bottom: 16, height: 21 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 70, bottom: 16, height: 24 },
            },
          ],
          sounds: [
            {
              text: "hmmmm…",
              x: 74,
              bottom: 50,
              tilt: -5,
              size: "soft",
              at: 600,
              drift: true,
            },
          ],
          caption: "story.ch7.answer.wasntIt",
          captionAt: 2200,
        },
      ],
    },
    {
      // Then Crackle, close, its eyes wide open, at you.
      id: "told-you",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 4000,
          actors: [
            {
              who: "crackle",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              spot: { x: 38, bottom: 2, height: 64 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.answer.shareASky",
              left: 16,
              right: 16,
              top: 8,
              at: 400,
            },
            {
              who: "crackle",
              line: "story.ch7.answer.toldYou",
              left: 50,
              right: 10,
              top: 34,
              at: 2000,
            },
          ],
        },
      ],
      replies: [
        { id: "itDid", line: "story.ch7.answer.itDid" },
        { id: "ratherNot", line: "story.ch7.answer.ratherNot" },
      ],
    },
    {
      // Over your shoulder.
      id: "go-back",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 3200,
          cues: [{ at: 1800, cue: "breeze", volume: 0.6 }],
          actors: [
            {
              who: "crackle",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              spot: { x: 62, bottom: 22, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 32, bottom: 15, height: 44 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.answer.lookedBack",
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
      // Panel 17 · establishing · 6 s: the whole hunt, at dawn.
      id: "the-hunt",
      panels: [
        {
          backdrop: "ring-stair",
          width: 1,
          ms: 6000,
          // "Footsteps on steel; wind from the south."
          cues: [
            { at: 500, cue: "patter" },
            { at: 900, cue: "breeze" },
          ],
          camera: {
            from: { x: 10, y: 0, zoom: 1.24 },
            to: { x: -9, y: 0, zoom: 1.24 },
            ms: 4000,
          },
          actors: [
            {
              who: "mystowl",
              pose: "idle",
              mood: "focus",
              spot: { x: 5.5, bottom: 21, height: 20 },
            },
            {
              who: "auralynx",
              pose: "idle",
              mood: "happy",
              spot: { x: 13, bottom: 21, height: 20 },
            },
            {
              who: "halcyra",
              pose: "idle",
              spot: { x: 20.4, bottom: 20.5, height: 20 },
            },
            {
              who: "lumoth",
              pose: "idle",
              spot: { x: 28.1, bottom: 21, height: 19.5 },
            },
            {
              who: "tidefin",
              pose: "idle",
              spot: { x: 37.4, bottom: 20, height: 20.5 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 48, bottom: 20, height: 22 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              spot: { x: 59, bottom: 20, height: 21 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 67.5, bottom: 20.5, height: 21 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 74.3, bottom: 20.5, height: 18.5 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 82, bottom: 19.5, height: 20.5 },
            },
            {
              who: "cindrake",
              pose: "walk",
              facing: "right",
              spot: { x: 90.5, bottom: 14, height: 22 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch7.answer.snuffIt",
              left: 58,
              right: 3,
              top: 8,
              at: 1600,
            },
            {
              who: "tidefin",
              line: "story.ch7.answer.allOfUs",
              left: 14,
              right: 48,
              top: 26,
              at: 3200,
            },
          ],
        },
      ],
    },
    {
      // Panel 18 · the world map at night · 5 s.
      id: "all-started",
      panels: [
        {
          backdrop: "map-night",
          width: 1,
          ms: 5000,
          // "A low, flat hum, once, from the map's west."
          cues: [{ at: 3000, cue: "hum", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 6, y: 2, zoom: 1.18 },
            at: 1800,
            ms: 3000,
          },
          actors: [],
          caption: "story.ch7.answer.allStarted",
          captionAt: 3600,
        },
      ],
    },
    {
      // What comes next has no Keeper, and no color yet.
      id: "next",
      panels: [
        {
          backdrop: "black",
          width: 1,
          ms: 2500,
          actors: [],
          sounds: [
            { text: "?", x: 47.5, bottom: 46, tilt: 0, size: "loud", at: 300 },
          ],
          caption: "story.ch7.answer.next",
          captionAt: 500,
        },
      ],
    },
  ],
};
