/**
 * Chapter 1, panels 12 to 14, with the read-through's pages (P13, P13b,
 * P14): after the Keeper, by the north wall. What it was holding up, and
 * why it chased everyone away; a while when nobody says anything; a card;
 * what it was not.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_GOOD_WHILE: Comic = {
  id: "ch1.goodWhile",
  place: { after: "c1-t8" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    {
      // Panel 12 · medium, the camera still · 5.5 s, on two pages: four
      // lines, two at a time.
      id: "holding-it",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 3200,
          cues: [{ at: 200, cue: "pebbles" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 3200,
          },
          puffs: [
            {
              of: "dust",
              x: 70,
              bottom: 6,
              size: 20,
              at: 0,
              ms: 2800,
              blow: 10,
            },
            {
              of: "dust",
              x: 40,
              bottom: 5,
              size: 16,
              at: 150,
              ms: 2800,
              blow: -12,
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.3,
              mood: "dizzy",
              moods: [
                { at: 450, mood: "worried" },
                { at: 2300, mood: "sad" },
              ],
              gazes: [{ at: 450, gaze: "left" }, { at: 2300 }],
              spot: { x: 71, bottom: 15.5, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "listening",
              gaze: "right",
              moods: [{ at: 2500, mood: "worried" }],
              spot: { x: 20, bottom: 15.5, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              mood: "surprised",
              gaze: "right",
              moods: [
                { at: 900, mood: "listening" },
                { at: 2700, mood: "worried" },
              ],
              spot: { x: 8, bottom: 15.5, height: 33 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              mood: "listening",
              gaze: "left",
              moods: [{ at: 2900, mood: "sad" }],
              spot: { x: 92, bottom: 15.5, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.humsWrong",
              left: 34,
              right: 42,
              top: 6,
              at: 600,
            },
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.outOfTune",
              left: 60,
              right: 3,
              top: 6,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // Why it charged at everybody who came near.
      id: "kept-away",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 3200,
          cues: [{ at: 1500, cue: "pebbles", volume: 0.6 }],
          camera: {
            from: { x: -4, y: 2, zoom: 1.2 },
            to: { x: -6, y: 3, zoom: 1.28 },
            ms: 3200,
          },
          props: [
            {
              picture: "pebbles-b",
              spot: { x: 80, bottom: 10, height: 7 },
              at: 1300,
              over: 160,
              slide: { from: { x: 0, y: -95 }, at: 1300, ms: 760, falls: true },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.3,
              mood: "ashamed",
              gaze: "down-right",
              spot: { x: 62, bottom: 15.5, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "listening",
              gaze: "right",
              moods: [
                { at: 1450, mood: "surprised" },
                { at: 2400, mood: "sad" },
              ],
              gazes: [
                { at: 1450, gaze: "up-right" },
                { at: 2400, gaze: "right" },
              ],
              spot: { x: 26, bottom: 15.5, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.keptAway",
              left: 12,
              right: 46,
              top: 7,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      id: "with-your-face",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 3400,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.3,
              mood: "listening",
              gaze: "left",
              moods: [{ at: 2500, mood: "normal" }],
              gazes: [{ at: 2500, gaze: "right" }],
              spot: { x: 62, bottom: 15.5, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "worried",
              gaze: "right",
              moods: [{ at: 2700, mood: "gentle" }],
              spot: { x: 26, bottom: 15.5, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              mood: "listening",
              gaze: "right",
              moods: [
                { at: 1300, mood: "surprised" },
                { at: 2800, mood: "gentle" },
              ],
              spot: { x: 12, bottom: 15.5, height: 33 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              mood: "listening",
              gaze: "left",
              moods: [{ at: 1600, mood: "gentle" }],
              spot: { x: 87, bottom: 15.5, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.withYourFace",
              left: 3,
              right: 50,
              top: 7,
              at: 400,
            },
            {
              who: "cragmuff",
              line: "story.ch1.hmph",
              left: 60,
              right: 14,
              top: 9,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Two of a kind.
      id: "did-not-ask",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 4800,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: -3, y: 0, zoom: 1.12 },
            ms: 4800,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.3,
              mood: "surprised",
              gaze: "left",
              moods: [
                { at: 1800, mood: "determined" },
                { at: 3300, mood: "sad" },
              ],
              gazes: [{ at: 1800 }],
              spot: { x: 62, bottom: 15.5, height: 55 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "worried",
              gaze: "right",
              moods: [{ at: 2700, mood: "sad" }],
              spot: { x: 26, bottom: 15.5, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              mood: "worried",
              gaze: "right",
              moods: [{ at: 3000, mood: "sad" }],
              spot: { x: 13, bottom: 15.5, height: 33 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              mood: "listening",
              gaze: "left",
              moods: [{ at: 3400, mood: "worried" }],
              spot: { x: 87, bottom: 15.5, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.whyNot",
              left: 3,
              right: 62,
              top: 7,
              at: 400,
            },
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.doesntAsk",
              left: 46,
              right: 18,
              top: 7,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      // By the wall now, still in daylight. Next, the quiet page: the same four,
      // in the same places, and the sun has gone down on them.
      id: "then-dont",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 5000,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.2,
              mood: "listening",
              gaze: "left",
              moods: [{ at: 2300, mood: "surprised" }],
              gazes: [{ at: 2300, gaze: "right" }],
              spot: { x: 56, bottom: 17, height: 56 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "ashamed",
              moods: [
                { at: 2300, mood: "listening" },
                { at: 4000, mood: "gentle" },
              ],
              gazes: [{ at: 2300, gaze: "right" }],
              spot: { x: 38, bottom: 17, height: 34 },
            },
            {
              who: "terradon",
              pose: "idle",
              mood: "listening",
              gaze: "left",
              moods: [{ at: 1950, mood: "gentle" }],
              spot: { x: 72, bottom: 17, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "sad",
              gaze: "right",
              moods: [
                { at: 2400, mood: "listening" },
                { at: 4300, mood: "gentle" },
              ],
              spot: { x: 25, bottom: 17, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.meNeither",
              left: 14,
              right: 58,
              top: 10,
              at: 400,
            },
            {
              who: "terradon",
              line: "story.ch1.goodWhile.thenDont",
              left: 66,
              right: 1,
              top: 5,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // Panel 13 · wide · 6 s: the quiet one. No joke, no lettered sound,
      // no bubble, nothing shakes. One at a time they sit, backs to the wall.
      id: "quiet",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 6000,
          cues: [{ at: 400, cue: "breeze", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 6000,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.2,
              mood: "surprised",
              gaze: "left",
              moods: [
                { at: 1300, mood: "worried" },
                { at: 4700, mood: "gentle" },
              ],
              gazes: [
                { at: 2300, gaze: "right" },
                { at: 3700, gaze: "left" },
                { at: 4700 },
              ],
              spot: { x: 56, bottom: 17, height: 56 },
            },
            {
              who: "wombolder",
              pose: "idle",
              holds: [{ at: 500, pose: "sit" }],
              mood: "gentle",
              spot: { x: 38, bottom: 17, height: 34 },
            },
            {
              who: "terradon",
              pose: "idle",
              holds: [{ at: 2000, pose: "sit" }],
              mood: "gentle",
              gaze: "left",
              gazes: [{ at: 2600 }],
              spot: { x: 72, bottom: 17, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              holds: [{ at: 3500, pose: "sit" }],
              tag: true,
              mood: "gentle",
              gaze: "right",
              gazes: [{ at: 4200 }],
              spot: { x: 25, bottom: 17, height: 34 },
            },
          ],
          caption: "story.ch1.goodWhile.while",
          captionAt: 4500,
        },
      ],
    },
    {
      // The card is delivered. It is studied.
      id: "horns",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3600,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.2,
              mood: "surprised",
              gaze: "left",
              moods: [
                { at: 1200, mood: "normal" },
                { at: 2700, mood: "gentle" },
              ],
              spot: { x: 64, bottom: -10, height: 73 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              has: {
                picture: "acorn-card",
                x: 16,
                up: -3,
                width: 46,
                tilt: 4,
                tucked: true,
              },
              mood: "gentle",
              gaze: "right",
              moods: [
                { at: 1500, mood: "surprised" },
                { at: 2900, mood: "gentle" },
              ],
              spot: { x: 24, bottom: 14, height: 44 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.horns",
              left: 20,
              right: 38,
              top: 8,
              at: 1300,
            },
          ],
        },
      ],
    },
    {
      // Why it told nobody. The card stays beside it.
      id: "bonked-it-wrong",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3800,
          },
          props: [
            {
              picture: "acorn-card-propped",
              spot: { x: 28, bottom: 8, height: 31 },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.15,
              beats: [{ at: 2400, pose: "blink" }],
              mood: "ashamed",
              gaze: "down-right",
              spot: { x: 60, bottom: -10, height: 73 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.bonkedWrong",
              left: 4,
              right: 50,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Panel 14 · close · 4 s, by the same wall in the same late light: its
      // horns dim. What it was not, by itself.
      id: "never-me",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 5400,
          // The ground, once more, only just.
          cues: [{ at: 1000, cue: "hum", volume: 0.5 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: -1, zoom: 1.12 },
            ms: 5400,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.1,
              mood: "worried",
              moods: [
                { at: 2800, mood: "surprised" },
                { at: 4300, mood: "gentle" },
              ],
              spot: { x: 56, bottom: -10, height: 73 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.stillWrong",
              left: 3,
              right: 54,
              top: 7,
              at: 500,
            },
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.neverMe",
              left: 58,
              right: 2,
              top: 7,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Wombolder's grin at the frame's edge.
      id: "tell-no-one",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 3000,
          camera: {
            from: { x: 0, y: -1, zoom: 1.12 },
            to: { x: 0, y: -1, zoom: 1.12 },
            ms: 3000,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              light: 0.1,
              mood: "normal",
              gaze: "left",
              gazes: [{ at: 2100, gaze: "right" }],
              spot: { x: 46, bottom: -10, height: 73 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              mood: "gentle",
              gaze: "left",
              moods: [{ at: 1850, mood: "happy" }],
              gazes: [{ at: 1850 }],
              spot: { x: 93, bottom: -34, height: 82 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goodWhile.tellNoOne",
              left: 3,
              right: 62,
              top: 8,
              at: 500,
            },
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.everyone",
              left: 72,
              right: 2,
              top: 28,
              at: 1900,
            },
          ],
        },
      ],
    },
  ],
};
