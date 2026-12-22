/**
 * Chapter 6 after its Keeper (T8): panels 13 to 16 of
 * docs/story/chapter-6.md on claude/story-design. Lumiwick lands, in a tail;
 * a string is tied; and it tells you, alone, where to look.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The two who are together at the Terrace's edge, over both its pages. */
const LUMIWICK_TIED: ComicActor = {
  who: "lumiwick",
  pose: "idle",
  mood: "happy",
  noShadow: true,
  spot: { x: 58, bottom: 33, height: 38 },
};
const CINDRAKE_TYING: ComicActor = {
  who: "cindrake",
  pose: "idle",
  facing: "right",
  mood: "focus",
  spot: { x: 38, bottom: 13, height: 42 },
};

export const CHAPTER_6_LANDING: Comic = {
  id: "ch6.landing",
  place: { after: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.landing.title",
  pages: [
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
              spot: { x: 52, bottom: 14, height: 38 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              moods: [{ at: 4300, mood: "normal" }],
              holds: [{ at: 4000, pose: "sit" }],
              light: 0.3,
              noShadow: true,
              begins: { x: -2, up: 62 },
              legs: [{ at: 200, ms: 4000, to: { x: 0, up: 0 } }],
              spot: { x: 61, bottom: 22, height: 19 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 18, bottom: 12, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 85, bottom: 13, height: 36 },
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
          cues: [
            { at: 0, cue: "fires" },
            { at: 2400, cue: "fires" },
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
          ms: 6500,
          camera: {
            from: { x: 0, y: -11, zoom: 1.46 },
            to: { x: 0, y: -12, zoom: 1.56 },
            ms: 6500,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "down",
              mood: "happy",
              spot: { x: 48, bottom: 15, height: 38 },
            },
            {
              who: "lumiwick",
              pose: "sit",
              mood: "normal",
              light: 0.3,
              spot: { x: 57, bottom: 14, height: 20 },
            },
          ],
          cues: [
            { at: 0, cue: "fires" },
            { at: 3200, cue: "fires" },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.landing.didntGoOut",
              left: 58,
              right: 4,
              top: 14,
              at: 1000,
            },
            {
              who: "pyranda",
              line: "story.ch6.landing.no",
              left: 3,
              right: 67,
              top: 5,
              at: 3000,
            },
            {
              who: "pyranda",
              line: "story.ch6.landing.holdTheString",
              left: 3,
              right: 67,
              top: 24,
              at: 4600,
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
          ms: 4000,
          camera: {
            from: { x: 6, y: -2, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 2500,
          },
          props: [
            {
              // From Cindrake's paws to the lantern's hem.
              picture: "festival-string-slack",
              spot: { x: 49, bottom: 18, height: 13 },
              tilt: -17,
              front: true,
            },
            {
              picture: "festival-coil",
              spot: { x: 23, bottom: 5, height: 13 },
              front: true,
            },
          ],
          actors: [
            LUMIWICK_TIED,
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "happy",
              spot: { x: 12, bottom: 14, height: 22 },
            },
            CINDRAKE_TYING,
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 84, bottom: 13, height: 42 },
            },
          ],
          cues: [
            { at: 300, cue: "knot" },
            { at: 1200, cue: "rockWind", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.landing.cheering",
              left: 5,
              right: 56,
              top: 9,
              at: 600,
            },
            {
              who: "lumiwick",
              line: "story.ch6.landing.veryLoud",
              left: 52,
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
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -2, y: 1, zoom: 1.22 },
            ms: 3600,
          },
          props: [
            {
              picture: "festival-string-slack",
              spot: { x: 49, bottom: 18, height: 13 },
              tilt: -17,
              front: true,
            },
          ],
          actors: [
            {
              ...LUMIWICK_TIED,
              moods: [{ at: 2300, mood: "focus" }],
            },
            CINDRAKE_TYING,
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
              left: 52,
              right: 6,
              top: 4,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Panel 16 · close · over your shoulder · 4.5 s: to you alone.
      id: "where-you-started",
      panels: [
        {
          backdrop: "sky-terrace-edge",
          width: 1,
          ms: 4500,
          camera: {
            from: { x: 0, y: 3, zoom: 1.34 },
            to: { x: 0, y: 4, zoom: 1.46 },
            ms: 4500,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              noShadow: true,
              spot: { x: 57, bottom: 26, height: 41 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: true,
              spot: { x: 34, bottom: 2, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.landing.whereYouStarted",
              left: 30,
              right: 8,
              top: 5,
              at: 1000,
            },
          ],
        },
      ],
    },
  ],
};
