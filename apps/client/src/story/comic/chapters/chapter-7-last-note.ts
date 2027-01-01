/**
 * Chapter 7's end, right after its thanks: the clue, the note, what answered
 * it, and the way back, the whole hunt together. It leads into the finale.
 */
import { nextChapterPage } from "../comic-caption";
import type { Comic, ComicActor } from "../comic-types";
import { HUM_IN_THE_DARK } from "../cues/notes";
import { noteBack } from "../hum-so-far";
import { previously } from "../previously";
import { CHAPTER_6_LANDING } from "./chapter-6-landing";
import {
  LISTENING,
  TOGETHER,
  overTheTown,
  tiedToTheOther,
  tiedTwins,
} from "./chapter-7-twins";

/**
 * Where the other is in each one's close-up: far enough, and high enough, that
 * the slack ribbon leaves by the panel's side, not through its bottom.
 */
const THE_OTHER = { off: 300, up: 20 };

/** Everyone who hunted the wrong note, at the head of the south stair. */
const HUNT: ComicActor[] = [
  {
    who: "mystowl",
    pose: "idle",
    mood: "focus",
    spot: { x: 5, bottom: 24, height: 20 },
  },
  {
    who: "auralynx",
    pose: "idle",
    mood: "happy",
    spot: { x: 12, bottom: 24, height: 20 },
  },
  { who: "halcyra", pose: "idle", spot: { x: 20.5, bottom: 24, height: 20 } },
  { who: "lumoth", pose: "idle", spot: { x: 27.8, bottom: 24, height: 19.5 } },
  { who: "tidefin", pose: "idle", spot: { x: 36.3, bottom: 24, height: 20.5 } },
  {
    who: "you",
    pose: "idle",
    facing: "right",
    tag: true,
    spot: { x: 45.5, bottom: 24, height: 21.5 },
  },
  {
    who: "wombolder",
    pose: "idle",
    facing: "right",
    spot: { x: 55.5, bottom: 24, height: 21 },
  },
  {
    who: "coilemur",
    pose: "idle",
    facing: "right",
    spot: { x: 63.7, bottom: 24, height: 21 },
  },
  {
    // On the stair's layer, or it would be drawn over Pyranda, a step nearer.
    who: "voltkit",
    pose: "idle",
    facing: "right",
    layer: "mid",
    spot: { x: 65.6, bottom: 24, height: 18.5 },
  },
  {
    who: "pyranda",
    pose: "idle",
    facing: "right",
    mood: "hurt",
    layer: "mid",
    spot: { x: 69.6, bottom: 16.9, height: 20.5 },
  },
  {
    who: "cindrake",
    pose: "walk",
    facing: "right",
    layer: "mid",
    spot: { x: 74, bottom: 9.8, height: 22 },
  },
];
export const CHAPTER_7_LAST_NOTE: Comic = {
  id: "ch7.lastNote",
  place: { after: "c7-t8" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.lastNote.title",
  pages: [
    {
      // The clue, from a Fizz that doesn't shout.
      id: "answering",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 6600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 1, y: 0, zoom: 1.06 },
            ms: 6600,
          },
          actors: tiedTwins(
            { mood: "happy" },
            {
              facing: "right",
              mood: "focus",
              floats: 3.3,
              spot: { x: 28, bottom: 10, height: 42 },
            },
            {
              facing: "left",
              mood: "focus",
              floats: 3.3,
              spot: { x: 76, bottom: 10, height: 42 },
            },
          ),
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.lastNote.nothingAfter",
              left: 3,
              right: 3,
              top: 8,
              at: 600,
            },
            {
              who: "fizz",
              line: "story.ch7.lastNote.somethingAnswered",
              left: 3,
              right: 3,
              top: 30,
              at: 3300,
            },
          ],
        },
      ],
    },
    {
      // So that was the whole quarrel.
      id: "each-other",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 0.5,
          ms: 2200,
          camera: {
            from: { x: 4, y: 0, zoom: 1.1 },
            to: { x: 4, y: 0, zoom: 1.13 },
            ms: 2200,
          },
          actors: tiedToTheOther(
            "crackle",
            {
              facing: "left",
              mood: "hurt",
              noShadow: "cut off",
              spot: { x: 50, bottom: -1, height: 54 },
            },
            THE_OTHER,
            { mood: "happy" },
          ),
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.lastNote.thoughtFizz",
              left: 6,
              right: 6,
              top: 8,
              at: 400,
            },
          ],
        },
        {
          backdrop: "ring-clear-close",
          width: 0.5,
          ms: 2200,
          camera: {
            from: { x: -4, y: 0, zoom: 1.1 },
            to: { x: -4, y: 0, zoom: 1.13 },
            ms: 2200,
          },
          actors: tiedToTheOther(
            "fizz",
            {
              facing: "right",
              mood: "hurt",
              noShadow: "cut off",
              spot: { x: 50, bottom: -1, height: 54 },
            },
            THE_OTHER,
            { mood: "happy" },
          ),
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.lastNote.thoughtCrackle",
              left: 6,
              right: 6,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Side by side, over everyone. Auralynx comes up for what it came to town
      // to hear (chapter-7-listen.ts): it is there when something answers.
      id: "listen-now",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 3200,
          cues: [{ at: 300, cue: "breeze", volume: 0.4 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 3200,
          },
          actors: [
            ...TOGETHER,
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 33, bottom: 17.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 51, bottom: 17.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 61, bottom: 17.5, height: 21 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "happy",
              walkIn: { from: 34, ms: 2200 },
              spot: { x: 72, bottom: 17.5, height: 24 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.lastNote.showYou",
              left: 50,
              right: 3,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Their note, held, over the lit town. Nobody remarks on it.
      id: "note",
      panels: [
        {
          backdrop: "coilworks-wide-lit",
          width: 1,
          ms: 5200,
          cues: [{ at: 900, cue: "keeperNote", semitones: 11 }],
          camera: {
            from: { x: -6, y: 14, zoom: 1.5 },
            to: { x: -4, y: 8, zoom: 1.24 },
            ms: 5200,
          },
          actors: [...overTheTown("happy")],
          sounds: [
            {
              text: { line: "story.ch7.lastNote.note" },
              x: 33,
              bottom: 63,
              tilt: -4,
              size: "loud",
              at: 900,
            },
            { text: "…", x: 43.5, bottom: 63, tilt: 0, size: "soft", at: 3700 },
          ],
        },
      ],
    },
    // All seven lights: everything looks finished.
    noteBack({ tuned: 7, line: "story.ch7.noteBack" }),
    {
      // In the dark: the held note, a breath, and one small voice, off, and\nbrave. No words.
      id: "in-the-dark",
      panels: [
        {
          backdrop: "black",
          width: 1,
          ms: 8000,
          cues: [
            { at: 300, cue: "keeperNote", volume: 0.35, semitones: 11 },
            {
              at: 2800,
              cue: "mm",
              cutAfter: 250,
              volume: HUM_IN_THE_DARK,
            },
            { at: 4200, cue: "mm", volume: HUM_IN_THE_DARK },
            { at: 5400, cue: "answer" },
          ],
          actors: [],
          sounds: [
            {
              text: { line: "story.ch7.lastNote.note" },
              x: 46.5,
              bottom: 84,
              tilt: 0,
              size: "soft",
              at: 300,
              until: 2600,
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
      // Everyone has stopped, and turns the other way.
      id: "wasnt-it",
      panels: [
        {
          backdrop: "ring-silent",
          width: 1,
          ms: 4400,
          cues: [{ at: 500, cue: "answerFar" }],
          actors: [
            ...LISTENING,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 38, bottom: 17.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 49, bottom: 17.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 59, bottom: 17.5, height: 21 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 70, bottom: 17.5, height: 24 },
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
          caption: "story.ch7.lastNote.wasntIt",
          captionAt: 2200,
        },
      ],
    },
    {
      // Then somebody says it.
      id: "the-wrong-note",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 4400,
          },
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              noShadow: "cut off",
              spot: { x: 30, bottom: -9, height: 52 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 68, bottom: -9, height: 56 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.lastNote.whatWasThat",
              left: 3,
              right: 54,
              top: 8,
              at: 300,
            },
            {
              who: "auralynx",
              line: "story.ch7.lastNote.thatsIt",
              left: 48,
              right: 3,
              top: 8,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // Crackle, close, and then closer, at you.
      id: "told-you",
      panels: [
        {
          backdrop: "ring-clear-close",
          width: 0.64,
          ms: 5600,
          actors: [
            {
              who: "crackle",
              pose: "idle",
              facing: "right",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 42, bottom: -6, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.lastNote.shareASky",
              left: 4,
              right: 14,
              top: 8,
              at: 400,
            },
            {
              who: "crackle",
              line: "story.ch7.lastNote.toldOne",
              left: 4,
              right: 14,
              top: 28,
              at: 2500,
            },
          ],
        },
        {
          backdrop: "ring-clear-close",
          width: 0.36,
          ms: 1800,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 1500,
          },
          actors: [
            {
              who: "crackle",
              pose: "idle",
              facing: "down",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 50, bottom: -11, height: 78 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.lastNote.you",
              left: 20,
              right: 20,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
    // What only you were told: chapter 6's own picture of it, and your answer.
    {
      ...previously(CHAPTER_6_LANDING, "where-you-started", {
        id: "remember",
        caption: "story.ch7.lastNote.whispered",
        cue: "breeze",
      }),
      replies: [
        { id: "itDid", line: "story.ch7.lastNote.itDid" },
        { id: "ratherNot", line: "story.ch7.lastNote.ratherNot" },
      ],
    },
    {
      // Over your shoulder.
      id: "go-back",
      panels: [
        {
          backdrop: "ring-clear",
          width: 1,
          ms: 4800,
          cues: [{ at: 1800, cue: "breeze", volume: 0.6 }],
          camera: {
            from: { x: 0, y: -17.7, zoom: 1.5 },
            to: { x: 0, y: -18.4, zoom: 1.54 },
            ms: 4800,
          },
          actors: [
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "focus",
              on: "the air",
              floats: 2,
              spot: { x: 57, bottom: 20.5, height: 23 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 39.5, bottom: 18.5, height: 24 },
            },
          ],
          bubbles: [
            {
              who: "crackle",
              line: "story.ch7.lastNote.lookedBack",
              left: 36,
              right: 4,
              top: 8,
              at: 500,
            },
            {
              who: "crackle",
              line: "story.ch7.lastNote.goBack",
              left: 36,
              right: 4,
              top: 26,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // The whole hunt, at dawn.
      id: "by-dawn",
      panels: [
        {
          backdrop: "ring-stair",
          width: 1,
          ms: 4600,
          cues: [
            { at: 500, cue: "patter" },
            { at: 900, cue: "breeze" },
          ],
          camera: {
            from: { x: 12, y: -3, zoom: 1.24 },
            to: { x: -7.5, y: -3, zoom: 1.24 },
            ms: 4000,
          },
          actors: [...HUNT],
          caption: "story.ch7.lastNote.byDawn",
          captionAt: 900,
        },
      ],
    },
    {
      // How they learn what you know.
      id: "so-where",
      panels: [
        {
          backdrop: "ring-stair",
          width: 1,
          ms: 5000,
          cues: [{ at: 200, cue: "breeze", volume: 0.5 }],
          camera: {
            from: { x: 0, y: -14.5, zoom: 1.76 },
            to: { x: 0, y: -15, zoom: 1.8 },
            ms: 5000,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 38, bottom: 24, height: 21 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 49, bottom: 24, height: 21.5 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 60.5, bottom: 24, height: 20 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.lastNote.whereIsIt",
              left: 3,
              right: 60,
              top: 8,
              at: 400,
            },
            {
              who: "auralynx",
              line: "story.ch7.lastNote.downThere",
              left: 46,
              right: 3,
              top: 8,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Who marches, and who, this once, waits.
      id: "the-hunt",
      panels: [
        {
          backdrop: "ring-stair-close",
          width: 0.38,
          ms: 2600,
          cues: [{ at: 300, cue: "patter", volume: 0.6 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2600,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              noShadow: "cut off",
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 50, bottom: -6, height: 56 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch7.lastNote.snuffIt",
              left: 6,
              right: 6,
              top: 8,
              at: 500,
            },
          ],
        },
        {
          backdrop: "ring-stair",
          width: 0.62,
          ms: 4400,
          cues: [{ at: 300, cue: "patter", volume: 0.4 }],
          camera: {
            from: { x: 0, y: -14.5, zoom: 1.76 },
            to: { x: 0, y: -15, zoom: 1.8 },
            ms: 4400,
          },
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 2400, mood: "happy" }],
              spot: { x: 39, bottom: 24, height: 20.5 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 60, bottom: 24, height: 21.5 },
            },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch7.lastNote.weAllGo",
              left: 3,
              right: 14,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The promise Pyranda made, a step too late.
      id: "promise",
      panels: [
        {
          backdrop: "ring-stair",
          width: 0.66,
          ms: 5200,
          cues: [{ at: 300, cue: "patter", volume: 0.7 }],
          camera: {
            from: { x: 0, y: -12, zoom: 1.76 },
            to: { x: 0, y: -12.5, zoom: 1.8 },
            ms: 5200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 39, bottom: 24, height: 20.5 },
            },
            {
              who: "cindrake",
              pose: "walk",
              facing: "right",
              mood: "focus",
              spot: { x: 62, bottom: 24, height: 22 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch7.lastNote.wait",
              left: 3,
              right: 44,
              top: 7,
              at: 400,
            },
            {
              who: "cindrake",
              line: "story.ch7.lastNote.onTheWay",
              left: 59,
              right: 3,
              top: 14,
              at: 3200,
            },
          ],
        },
        {
          backdrop: "ring-stair-close",
          width: 0.34,
          ms: 2800,
          cues: [{ at: 300, cue: "breeze", volume: 0.5 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 2800,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              noShadow: "cut off",
              spot: { x: 50, bottom: -10, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch7.lastNote.dontLetThem",
              left: 6,
              right: 6,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Last on the stair: Mystowl and its tea. It never answers.
      id: "the-owl",
      panels: [
        {
          backdrop: "ring-stair",
          width: 0.54,
          ms: 3800,
          cues: [{ at: 200, cue: "breeze", volume: 0.4 }],
          camera: {
            from: { x: 0, y: -12, zoom: 1.76 },
            to: { x: 0, y: -12.5, zoom: 1.8 },
            ms: 3800,
          },
          props: [
            {
              picture: "dawn-tea",
              spot: { x: 55.4, bottom: 23.4, height: 7.8 },
              front: true,
            },
          ],
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 39, bottom: 24, height: 18.5 },
            },
            {
              who: "mystowl",
              pose: "idle",
              facing: "left",
              mood: "normal",
              spot: { x: 62, bottom: 24, height: 20 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.lastNote.seeEverything",
              left: 3,
              right: 20,
              top: 8,
              at: 400,
            },
          ],
        },
        {
          backdrop: "ring-stair-close",
          width: 0.46,
          ms: 3200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 3200,
          },
          props: [
            {
              picture: "dawn-tea",
              spot: { x: 66.5, bottom: -6, height: 24 },
              front: true,
            },
          ],
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "normal",
              noShadow: "cut off",
              spot: { x: 15, bottom: -10, height: 46 },
            },
            {
              who: "mystowl",
              pose: "idle",
              facing: "down",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 66, bottom: -10, height: 62 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.lastNote.aYes",
              left: 4,
              right: 40,
              top: 6,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      // The world map at night, its west lighting up.
      id: "all-started",
      panels: [
        {
          backdrop: "map-night",
          width: 1,
          ms: 5000,
          cues: [{ at: 3000, cue: "hum", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 6, y: 2, zoom: 1.18 },
            at: 1800,
            ms: 3000,
          },
          actors: [],
          caption: "story.ch7.lastNote.allStarted",
          captionAt: 3600,
        },
      ],
    },
    // What comes next: the finale, in the dark the wrong note came from.
    nextChapterPage(8, {
      backdrop: "black",
      sounds: [
        { text: "?", x: 47.5, bottom: 46, tilt: 0, size: "loud", at: 300 },
      ],
    }),
  ],
};
