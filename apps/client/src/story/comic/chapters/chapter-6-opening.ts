/**
 * Chapter 6's opening comic, before its first stage (T1): panels 1 to 4 of
 * docs/story/chapter-6.md on claude/story-design (section 10, "Opening").
 */
import type { Comic, ComicActor, ComicProp } from "../comic-types";

/** The woodpile's two pages share the heap Pyranda hides behind and the two
 * who find it. */
const LOGS: ComicProp = {
  picture: "hearthhollow-logs",
  spot: { x: 67, bottom: 8, height: 21 },
  front: true,
};
const CINDRAKE_BY_THE_LOGS: ComicActor = {
  who: "cindrake",
  pose: "idle",
  facing: "right",
  spot: { x: 19, bottom: 22, height: 34 },
};
const YOU_BY_THE_LOGS: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 41, bottom: 13, height: 46 },
};

export const CHAPTER_6_OPENING: Comic = {
  id: "ch6.opening",
  place: { before: "c6-t1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.title",
  pages: [
    {
      // Panel 1 · establishing · low angle · 5 s: the road in, and up.
      id: "road-in",
      panels: [
        {
          backdrop: "peaks-wide",
          width: 1,
          ms: 5000,
          // From the village up its slope to the one small light over it.
          camera: {
            from: { x: 0, y: -8, zoom: 1.4 },
            to: { x: 0, y: 6, zoom: 1.14 },
            ms: 4600,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              beats: [{ at: 3000, pose: "basic" }],
              spot: { x: 88, bottom: 68, height: 11 },
            },
          ],
          sounds: [
            {
              text: "hah-hah-hah",
              x: 66,
              bottom: 62,
              tilt: 8,
              size: "soft",
              at: 3000,
            },
          ],
          cues: [
            { at: 300, cue: "rockWind" },
            { at: 3000, cue: "cackleFar" },
          ],
          caption: "story.ch6.opening.place",
          captionAt: 1000,
        },
      ],
    },
    {
      // Panel 2 · medium · eye level · 4 s: the soup kitchen.
      id: "soup-kitchen",
      panels: [
        {
          backdrop: "hearthhollow-kitchen",
          width: 1,
          ms: 4200,
          // Along the cold teapots, to you at the door.
          camera: {
            from: { x: 6, y: 0, zoom: 1.14 },
            to: { x: -2, y: 0, zoom: 1.05 },
            ms: 4000,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 62, bottom: 15, height: 29 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 400, pose: "skill1" }],
              // The pot it is warming: on the floor, its paw at the handle.
              has: { picture: "festival-teapot", x: 26, up: -12, width: 36 },
              spot: { x: 37.2, bottom: 13, height: 41 },
            },
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 3200, pose: "basic" }],
              spot: { x: 49, bottom: 9, height: 17 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 84, bottom: 13, height: 41 },
            },
          ],
          puffs: [
            {
              of: "steam",
              x: 54,
              bottom: 16,
              size: 16,
              at: 3250,
              ms: 1300,
              blow: 40,
              front: true,
            },
          ],
          sounds: [
            {
              text: "pff",
              x: 52,
              bottom: 31,
              tilt: -6,
              size: "soft",
              at: 3250,
              drift: true,
            },
          ],
          cues: [{ at: 600, cue: "kettleSings" }],
          bubbles: [
            {
              who: "cindrake",
              line: "quips.cindrake.tea",
              left: 5,
              right: 58,
              top: 6,
              at: 800,
            },
            {
              who: "ladle",
              line: "story.ch6.opening.gazpacho",
              left: 46,
              right: 14,
              top: 14,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // Panel 3 · very low angle · 6.5 s: up between the chimneys…
      id: "you-cant",
      panels: [
        {
          backdrop: "hearthhollow-chimneys",
          width: 1,
          ms: 2600,
          camera: {
            from: { x: 0, y: 6, zoom: 1.2 },
            to: { x: 0, y: 3, zoom: 1.1 },
            ms: 2600,
          },
          actors: [
            {
              // Leaning over the edge of the sky to shout down.
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              beats: [{ at: 300, pose: "basic" }],
              spot: { x: 58, bottom: 43, height: 27 },
            },
          ],
          cues: [{ at: 200, cue: "cackle" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.opening.youCant",
              left: 22,
              right: 6,
              top: 3,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // …then down, to the doorstep under it.
      id: "fight-the-sky",
      panels: [
        {
          backdrop: "hearthhollow",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 12, zoom: 1.3 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1600,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              spot: { x: 21, bottom: 18, height: 26 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "down",
              mood: "focus",
              beats: [{ at: 3700, pose: "skill1" }],
              spot: { x: 61, bottom: 13, height: 43 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 82, bottom: 13, height: 43 },
            },
          ],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.opening.seesAll",
              left: 5,
              right: 58,
              top: 3,
              at: 700,
            },
            {
              who: "ladle",
              line: "story.ch6.opening.stillUp",
              left: 5,
              right: 58,
              top: 30,
              at: 2200,
            },
            {
              who: "cindrake",
              line: "story.ch6.opening.fightTheSky",
              left: 46,
              right: 18,
              top: 14,
              at: 3900,
            },
          ],
        },
      ],
    },
    {
      // Panel 4 · close · eye level · 4 s: a tail in the woodpile.
      id: "woodpile",
      panels: [
        {
          backdrop: "hearthhollow-woodpile",
          width: 1,
          ms: 3200,
          camera: {
            from: { x: -3, y: 0, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 3000,
          },
          props: [LOGS],
          actors: [
            CINDRAKE_BY_THE_LOGS,
            {
              // Turned away it is all tail; poked, it peeks out of it.
              who: "pyranda",
              pose: "idle",
              facing: "up",
              turns: [{ at: 1500, facing: "left" }],
              mood: "hurt",
              beats: [{ at: 1500, pose: "blink" }],
              spot: { x: 66, bottom: 14, height: 48 },
            },
            { ...YOU_BY_THE_LOGS, beats: [{ at: 1200, pose: "basic" }] },
          ],
          cues: [
            { at: 900, cue: "logs" },
            { at: 1500, cue: "pyrandaSqueak" },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "quips.pyranda.hide",
              left: 42,
              right: 3,
              top: 5,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      id: "it-loves-that",
      panels: [
        {
          backdrop: "hearthhollow-woodpile",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3000,
          },
          props: [LOGS],
          actors: [
            CINDRAKE_BY_THE_LOGS,
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              beats: [{ at: 1900, pose: "blink" }],
              spot: { x: 66, bottom: 14, height: 48 },
            },
            YOU_BY_THE_LOGS,
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.opening.itLovesThat",
              left: 3,
              right: 56,
              top: 8,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.opening.inAdvance",
              left: 47,
              right: 3,
              top: 5,
              at: 1900,
            },
          ],
        },
      ],
    },
  ],
};
