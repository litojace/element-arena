/**
 * Chapter 6 before its Keeper (T8): panels 11 and 12 of
 * docs/story/chapter-6.md on claude/story-design. Lumiwick close at last;
 * Pyranda says the clue to its phase, it hides in the sky; and it says, once
 * and quietly, what it is afraid of.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_TERRACE: Comic = {
  id: "ch6.terrace",
  place: { before: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.terrace.title",
  pages: [
    {
      // Panel 11 · wide · low angle · 4.5 s: it swoops over the party.
      id: "all-the-way-up",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4500,
          camera: {
            from: { x: 0, y: -9, zoom: 1.26 },
            to: { x: 0, y: 1, zoom: 1.03 },
            ms: 1500,
          },
          shake: { at: 500, strength: "light" },
          props: [
            {
              picture: "sky-terrace-pier",
              spot: { x: 6, bottom: -4, height: 66 },
              front: true,
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              facing: "down",
              mood: "happy",
              light: 0.8,
              beats: [
                { at: 300, pose: "dash" },
                { at: 3000, pose: "basic" },
              ],
              begins: { x: -46, up: 30 },
              legs: [{ at: 100, ms: 1100, to: { x: 0, up: 0 } }],
              on: "the air",
              floats: 4,
              spot: { x: 55, bottom: 13, height: 47 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 23, bottom: 13, height: 30 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 90, bottom: 13, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 79, bottom: 13, height: 30 },
            },
          ],
          sounds: [
            {
              text: "WHOOSH",
              x: 15,
              bottom: 58,
              tilt: -9,
              size: "loud",
              at: 500,
              until: 1600,
            },
          ],
          cues: [
            { at: 100, cue: "hotAir" },
            { at: 1500, cue: "cackle" },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.terrace.allTheWayUp",
              left: 24,
              right: 12,
              top: 3,
              at: 1800,
            },
            {
              who: "lumiwick",
              // Right of its flame, so that the tail never lies on it.
              line: "story.ch6.terrace.soup",
              left: 58,
              right: 2,
              top: 26,
              at: 3000,
            },
          ],
        },
      ],
      replies: [
        { id: "cameToAsk", line: "story.ch6.terrace.cameToAsk" },
        { id: "isThereSoup", line: "story.ch6.terrace.isThereSoup" },
      ],
    },
    {
      // Panel 12 · medium: at eye level, its flame guttering.
      id: "where-it-hides",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: -1, y: 0, zoom: 1.08 },
            ms: 4200,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.22,
              on: "the air",
              floats: 4,
              spot: { x: 66, bottom: 14, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 12, bottom: 13, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 29, bottom: 13, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 90, bottom: 13, height: 42 },
            },
          ],
          cues: [{ at: 100, cue: "flameFlutters" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.terrace.whereItHides",
              left: 46,
              right: 4,
              top: 3,
              at: 400,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.snuffIt",
              left: 30,
              right: 28,
              top: 26,
              at: 1700,
            },
          ],
        },
      ],
    },
    {
      // Cindrake's answer, before Pyranda's.
      id: "make-you",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 3000,
          camera: {
            from: { x: 4, y: -2, zoom: 1.18 },
            to: { x: 6, y: -3, zoom: 1.26 },
            ms: 3000,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 20, bottom: 13, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 900, pose: "basic" }],
              spot: { x: 42, bottom: 13, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.terrace.makeYou",
              left: 28,
              right: 38,
              top: 6,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // …then close: Pyranda steps out, and the laugh comes late.
      id: "hide-in-the-sky",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -7, y: -7, zoom: 1.34 },
            ms: 4000,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              moods: [
                { at: 1600, mood: "hurt" },
                { at: 3300, mood: "happy" },
              ],
              light: 0.12,
              on: "the air",
              floats: 4,
              beats: [{ at: 3300, pose: "basic" }],
              spot: { x: 66, bottom: 13, height: 42 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              moods: [{ at: 900, mood: "focus" }],
              begins: { x: -16 },
              legs: [{ at: 100, ms: 1400, to: { x: 0 }, gait: "walk" }],
              spot: { x: 38, bottom: 13, height: 42 },
            },
          ],
          cues: [
            { at: 100, cue: "flameFlutters" },
            { at: 3300, cue: "cackle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.terrace.hideInTheSky",
              left: 5,
              right: 46,
              top: 5,
              at: 1000,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.lateLaugh",
              left: 62,
              right: 4,
              top: 10,
              at: 3300,
            },
          ],
        },
      ],
    },
    {
      // The quiet one: no joke, no HAH, nothing else moving. Keep it so.
      id: "your-flame",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 8000,
          camera: {
            from: { x: 0, y: -4, zoom: 1.3 },
            to: { x: 0, y: -8, zoom: 1.4 },
            ms: 8000,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.1,
              on: "the air",
              floats: 6,
              spot: { x: 60, bottom: 19, height: 33 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 36, bottom: 13, height: 36 },
            },
          ],
          cues: [
            { at: 100, cue: "flameFlutters", volume: 0.6 },
            { at: 4600, cue: "flameFlutters", volume: 0.4 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.terrace.areYouOkay",
              left: 3,
              right: 56,
              top: 5,
              at: 600,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.flickeredOnce",
              left: 47,
              right: 2,
              top: 2,
              at: 2800,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.goneOut",
              left: 47,
              right: 2,
              top: 17,
              at: 5200,
            },
          ],
        },
      ],
    },
    {
      // Up it goes again, and the plan: three cold braziers, three of you.
      id: "somewhere-warm",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 7600,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.3,
              on: "the air",
              floats: 26,
              begins: { x: 0, up: -34 },
              legs: [{ at: 1700, ms: 1000, to: { x: 0, up: 0 } }],
              beats: [{ at: 2700, pose: "basic" }],
              spot: { x: 68, bottom: 44, height: 20 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 6000, pose: "skill1" }],
              spot: { x: 14, bottom: 13, height: 36 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 40, bottom: 13, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 88, bottom: 13, height: 35 },
            },
          ],
          cues: [
            { at: 1700, cue: "hotAir", volume: 0.6 },
            { at: 2700, cue: "cackle", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.terrace.somewhereWarm",
              left: 20,
              right: 48,
              top: 5,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.allColdDownThere",
              left: 62,
              right: 2,
              top: 2,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // The plan: three cold braziers, three of you.
      id: "three-braziers",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: 1, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 5200,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              turns: [{ at: 2500, facing: "down" }],
              beats: [{ at: 2700, pose: "skill1" }],
              spot: { x: 38, bottom: 13, height: 35 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 3400, mood: "hurt" }],
              spot: { x: 61, bottom: 13, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 87, bottom: 13, height: 35 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.terrace.wontHoldStill",
              left: 18,
              right: 24,
              top: 4,
              at: 400,
            },
            {
              who: "cindrake",
              line: "story.ch6.terrace.oneEach",
              left: 18,
              right: 24,
              top: 20,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // One small dragon, one big brazier.
      id: "i-can-do-nine",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: -12, y: -6, zoom: 1.26 },
            to: { x: -16, y: -8, zoom: 1.36 },
            ms: 4600,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              moods: [{ at: 2500, mood: "focus" }],
              spot: { x: 62, bottom: 13, height: 27 },
            },
          ],
          cues: [{ at: 100, cue: "rockWind", volume: 0.6 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.terrace.byMyself",
              left: 36,
              right: 30,
              top: 8,
              at: 700,
            },
            {
              who: "pyranda",
              line: "story.ch6.terrace.canDoNine",
              left: 36,
              right: 30,
              top: 26,
              at: 2700,
            },
          ],
        },
      ],
    },
  ],
};
