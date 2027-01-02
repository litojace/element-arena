/**
 * Chapter 6 after its Keeper (T8): panels 13 to 16 of
 * docs/story/chapter-6.md on claude/story-design. Nobody strikes an open
 * heart; Lumiwick lands, in a tail; a string is tied; and it tells you,
 * alone, where to look. (The fight's last trick counts to twelve,
 * packages/shared's PLACE_TO_LAND: "T-twelve." follows that number.)
 */
import type { Comic, ComicActor, ComicProp } from "../comic-types";

/** The two who are together at the Terrace's edge, over both its pages. */
const LUMIWICK_TIED: ComicActor = {
  who: "lumiwick",
  pose: "idle",
  mood: "happy",
  on: "the air",
  floats: 20,
  spot: { x: 58, bottom: 33, height: 38 },
};
const CINDRAKE_TYING: ComicActor = {
  who: "cindrake",
  pose: "idle",
  facing: "right",
  mood: "focus",
  gaze: "up-right",
  headLean: -6,
  spot: { x: 38, bottom: 13, height: 40 },
};
/**
 * From Cindrake's near paw to the lantern's hem. It goes behind them both,
 * an end's length past each: the panel's shape moves them apart, and an end
 * must never hang in the air.
 */
const STRING_TIED: ComicProp = {
  picture: "festival-string-slack",
  spot: { x: 49.1, bottom: 15.5, height: 16.6 },
  tilt: -23,
};

/** The rest of the string, on the stones by Pyranda's paws. Puff brings it. */
const COIL_AT_ITS_FEET: ComicProp = {
  picture: "festival-coil",
  spot: { x: 46, bottom: 12, height: 11 },
  front: true,
};

/** Behind it, having pushed it all the way up. */
const PUFF_WITH_THE_COIL: ComicActor = {
  who: "puff",
  pose: "idle",
  facing: "left",
  mood: "happy",
  spot: { x: 54, bottom: 14, height: 20 },
};
/** How far off to the side the two come in from, percent of the panel. */
const PUFF_FROM = 45;

/**
 * Let go of, it hangs from the lantern's hem to its coil on the stones; its
 * top is behind the lantern, its end behind the coil.
 */
const STRING_LET_GO: ComicProp[] = [
  { picture: "festival-string", spot: { x: 62, bottom: 11, height: 32 } },
  { picture: "festival-coil", spot: { x: 62.5, bottom: 7, height: 10 } },
];
/** The same, close: from the hem and out of the picture. */
const STRING_BELOW: ComicProp = {
  picture: "festival-string",
  spot: { x: 50, bottom: -14, height: 48 },
};

export const CHAPTER_6_LANDING: Comic = {
  id: "ch6.landing",
  place: { after: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.landing.title",
  pages: [
    {
      // Three tall fires; and Pyranda, still counting.
      id: "t-twelve",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 0, y: -5, zoom: 1.28 },
            to: { x: 0, y: -4, zoom: 1.2 },
            ms: 3400,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 62, bottom: 13, height: 40 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 38, bottom: 13, height: 38 },
            },
          ],
          cues: [{ at: 0, cue: "fires" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.landing.twelve",
              left: 42,
              right: 24,
              top: 4,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // And it looks: every fire is still burning.
      id: "open-your-eyes",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: -5, zoom: 1.22 },
            to: { x: 0, y: -3, zoom: 1.12 },
            ms: 4000,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 2000, mood: "normal" }],
              turns: [{ at: 2600, facing: "right" }],
              spot: { x: 62, bottom: 13, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 38, bottom: 13, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.openYourEyes",
              left: 12,
              right: 56,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The fight it came for, there for the taking.
      id: "nobody-move",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 6400,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.18,
              on: "the air",
              floats: 39,
              spot: { x: 61, bottom: 57, height: 24 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 2500, mood: "normal" }],
              gaze: "up-right",
              headLean: -10,
              spot: { x: 38, bottom: 13, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 61, bottom: 13, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 9,
              spot: { x: 88, bottom: 13, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.oneHit",
              left: 3,
              right: 58,
              top: 4,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // It looks again, and lets the fight go.
      id: "its-shaking",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: -2, zoom: 1.08 },
            to: { x: 0, y: -3, zoom: 1.12 },
            ms: 5200,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.14,
              on: "the air",
              floats: 35,
              spot: { x: 64, bottom: 53, height: 23 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              turns: [{ at: 3000, facing: "left" }],
              spot: { x: 60, bottom: 13, height: 37 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "normal",
              gaze: "up-right",
              headLean: -10,
              spot: { x: 38, bottom: 13, height: 37 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 9,
              spot: { x: 87.5, bottom: 13, height: 37 },
            },
          ],
          cues: [{ at: 0, cue: "flameFlutters" }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.itsShaking",
              left: 10,
              right: 48,
              top: 5,
              at: 600,
            },
            {
              who: "cindrake",
              line: "story.ch6.landing.nobodySneeze",
              left: 10,
              right: 48,
              top: 22,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Panel 13 · wide · eye level · 6 s, no words: it comes down.
      id: "comes-down",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 6000,
          camera: {
            from: { x: 0, y: 1, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 6000,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 4400, mood: "happy" }],
              spot: { x: 58.5, bottom: 13, height: 38 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              moods: [{ at: 4300, mood: "normal" }],
              holds: [{ at: 4000, pose: "sit" }],
              light: 0.3,
              on: "the air",
              floats: 8,
              // From where it hung on the page before.
              begins: { x: -3.5, up: 33 },
              legs: [{ at: 200, ms: 4000, to: { x: 0, up: 0 } }],
              spot: { x: 67.5, bottom: 21, height: 19 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 38, bottom: 13, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 88, bottom: 13, height: 36 },
            },
          ],
          sounds: [
            {
              text: "fwmp",
              x: 64,
              bottom: 44,
              tilt: 5,
              size: "soft",
              at: 4400,
            },
          ],
          // Only the fires, until it is down.
          cues: [
            { at: 900, cue: "fires" },
            { at: 4200, cue: "softLanding" },
          ],
        },
      ],
    },
    {
      // Panel 14 · close · eye level · 6.5 s: the quiet one.
      id: "didnt-go-out",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: -12, y: -9, zoom: 1.36 },
            to: { x: -13, y: -10, zoom: 1.46 },
            ms: 4000,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "right",
              mood: "happy",
              spot: { x: 58.5, bottom: 14, height: 38 },
            },
            {
              who: "lumiwick",
              pose: "sit",
              mood: "normal",
              light: 0.3,
              spot: { x: 67.5, bottom: 14, height: 20 },
            },
          ],
          cues: [{ at: 0, cue: "fires" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.landing.didntGoOut",
              voice: "whisper",
              left: 62,
              right: 3,
              top: 14,
              at: 1000,
            },
          ],
        },
      ],
    },
    {
      // …and the answer, as quiet.
      id: "no",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 3200,
          camera: {
            from: { x: -13, y: -10, zoom: 1.46 },
            to: { x: -14, y: -11, zoom: 1.5 },
            ms: 3200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "right",
              mood: "happy",
              spot: { x: 58.5, bottom: 14, height: 38 },
            },
            {
              who: "lumiwick",
              pose: "sit",
              mood: "normal",
              light: 0.3,
              spot: { x: 67.5, bottom: 14, height: 20 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.landing.no",
              left: 20,
              right: 50,
              top: 5,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // The festival's string, brought up in its coil.
      id: "up-again",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: -2, zoom: 1.22 },
            to: { x: 0, y: -3, zoom: 1.3 },
            ms: 6600,
          },
          props: [
            {
              ...COIL_AT_ITS_FEET,
              slide: {
                from: { x: PUFF_FROM, y: 0 },
                at: 0,
                ms: 2200,
                asLeg: true,
              },
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 35.5, bottom: 14, height: 40 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "normal",
              light: 0.35,
              on: "the air",
              floats: 8,
              moods: [
                { at: 2600, mood: "hurt" },
                { at: 5400, mood: "happy" },
              ],
              spot: { x: 64.5, bottom: 22, height: 30 },
            },
            {
              ...PUFF_WITH_THE_COIL,
              begins: { x: PUFF_FROM },
              legs: [{ at: 0, ms: 2200, to: { x: 0 }, gait: "walk" }],
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.landing.holdTheString",
              left: 4,
              right: 62,
              top: 4,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.landing.ifItFlickers",
              left: 60,
              right: 5,
              top: 5,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // What changed.
      id: "warm-here-now",
      panels: [
        {
          backdrop: "sky-terrace-alight",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 0, y: -4, zoom: 1.2 },
            to: { x: 0, y: -5, zoom: 1.28 },
            ms: 3800,
          },
          props: [COIL_AT_ITS_FEET],
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 35.5, bottom: 14, height: 40 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.35,
              on: "the air",
              floats: 6,
              moods: [{ at: 2100, mood: "happy" }],
              spot: { x: 64.5, bottom: 20, height: 30 },
            },
            PUFF_WITH_THE_COIL,
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.landing.warmHereNow",
              left: 12,
              right: 38,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Panel 15 · medium · eye level · 8 s: the string…
      id: "the-string",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 6, y: -3.5, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 2500,
          },
          props: [
            STRING_TIED,
            {
              picture: "festival-coil",
              spot: { x: 30, bottom: 5, height: 13 },
              front: true,
            },
          ],
          actors: [
            LUMIWICK_TIED,
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              spot: { x: 22, bottom: 13, height: 22 },
            },
            CINDRAKE_TYING,
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 6,
              spot: { x: 84, bottom: 13, height: 42 },
            },
          ],
          cues: [{ at: 300, cue: "knot" }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.yelledForYou",
              left: 2,
              right: 50,
              top: 1,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      id: "a-job-too",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 1, y: 0, zoom: 1.08 },
            ms: 2500,
          },
          props: [
            STRING_TIED,
            {
              picture: "festival-coil",
              spot: { x: 30, bottom: 5, height: 13 },
              front: true,
            },
          ],
          actors: [
            LUMIWICK_TIED,
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              spot: { x: 22, bottom: 13, height: 22 },
            },
            CINDRAKE_TYING,
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 6,
              spot: { x: 84, bottom: 13, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.cheering",
              left: 2,
              right: 54,
              top: 4,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.landing.veryLoud",
              left: 58,
              right: 8,
              top: 4,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // …and the question, which it won't answer.
      id: "not-telling",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: -2, y: -2, zoom: 1.12 },
            ms: 3600,
          },
          props: [STRING_TIED],
          actors: [
            {
              ...LUMIWICK_TIED,
              moods: [{ at: 2300, mood: "focus" }],
            },
            CINDRAKE_TYING,
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 6,
              spot: { x: 84, bottom: 13, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.whereIsIt",
              left: 5,
              right: 54,
              top: 8,
              at: 400,
            },
            {
              who: "lumiwick",
              line: "story.ch6.landing.neitherWillTheOwl",
              voice: "speech",
              left: 49,
              right: 2,
              top: 4,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Cindrake stomps off along the wall. You stay.
      id: "more-string",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: -2, zoom: 1.1 },
            to: { x: 0, y: 1, zoom: 1.05 },
            ms: 5200,
          },
          props: STRING_LET_GO,
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              on: "the air",
              floats: 20,
              spot: { x: 62, bottom: 33, height: 34 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 500, pose: "skill1" }],
              turns: [{ at: 2300, facing: "left" }],
              moods: [{ at: 2900, mood: "normal" }],
              spot: { x: 26, bottom: 13, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              gaze: "up-left",
              headLean: 6,
              spot: { x: 84, bottom: 13, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.findItOurselves",
              left: 4,
              right: 46,
              top: 2,
              at: 500,
            },
            {
              who: "cindrake",
              line: "story.ch6.landing.moreString",
              left: 4,
              right: 58,
              top: 20,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Panel 16 · close · over your shoulder: to you alone.
      id: "only-for-you",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 4800,
          camera: {
            from: { x: 0, y: 8, zoom: 1.34 },
            to: { x: 0, y: 6.5, zoom: 1.46 },
            ms: 4800,
          },
          props: [STRING_BELOW],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 50, bottom: 24, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 29, bottom: 2, height: 50 },
            },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.landing.neverSaid",
              left: 50,
              right: 1,
              top: 4,
              at: 600,
            },
            {
              who: "lumiwick",
              line: "story.ch6.landing.onlyForYou",
              left: 56,
              right: 0,
              top: 26,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // The clue, closer still, and nothing beside it.
      id: "where-you-started",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 5, zoom: 1.5 },
            to: { x: 0, y: 4, zoom: 1.56 },
            ms: 4200,
          },
          props: [STRING_BELOW],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 50, bottom: 24, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 29, bottom: 2, height: 50 },
            },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.landing.whereYouStarted",
              voice: "whisper",
              left: 48,
              right: 1,
              top: 5,
              at: 900,
            },
          ],
        },
      ],
    },
  ],
};
