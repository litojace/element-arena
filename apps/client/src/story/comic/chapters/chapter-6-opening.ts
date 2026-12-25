/**
 * Chapter 6's opening comic, before its first stage (T1): panels 1 to 4 of
 * docs/story/chapter-6.md on claude/story-design (section 10, "Opening"),
 * and the pages its read-through added: why you came, who is up there, and
 * what shuts the road.
 */
import type { Comic, ComicActor, ComicProp } from "../comic-types";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import { CHAPTER_5_NIGHT } from "./chapter-5-night";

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
  spot: { x: 19, bottom: 20, height: 34 },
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
    humSoFar({
      tuned: 5,
      lines: [
        "story.ch6.before.hum",
        "story.ch6.before.count",
        "story.ch6.before.hunt",
      ],
    }),
    // Prismell, telling you whom to ask. (A little lower than it ended: the
    // lamps stand clear of the three lines.)
    previously(CHAPTER_5_NIGHT, "didnt-see", {
      caption: "story.ch6.previously",
      then: ["story.ch6.before.yourFace", "story.ch6.before.askIt"],
      camera: { x: 0, y: 5.5, zoom: 1.11 },
    }),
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
              edged: true,
              on: "the air",
              noShadow: "in the air",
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
      // Why you are here, in one line: small, under the small light.
      id: "one-question",
      panels: [
        {
          backdrop: "peaks-wide",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: -7.5, zoom: 1.15 },
            to: { x: -7, y: -12, zoom: 1.24 },
            ms: 4200,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              edged: true,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 88, bottom: 60, height: 11 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 55, bottom: 9, height: 27 },
            },
          ],
          cues: [{ at: 200, cue: "rockWind", volume: 0.7 }],
          caption: "story.ch6.opening.oneQuestion",
          captionAt: 700,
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
            from: { x: 6, y: -3.5, zoom: 1.14 },
            to: { x: -2, y: 0, zoom: 1.05 },
            ms: 4000,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "left",
              spot: { x: 62, bottom: 13, height: 29 },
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
              spot: { x: 49, bottom: 13, height: 17 },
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
              x: 41,
              bottom: 30,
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
      // Auntie Ladle has heard of you; a hungry guest counts for more.
      id: "keeper-person",
      panels: [
        {
          backdrop: "hearthhollow-kitchen",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: -3, y: 0, zoom: 1.07 },
            to: { x: -3.4, y: 0, zoom: 1.08 },
            ms: 3800,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              spot: { x: 54, bottom: 13, height: 29 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              beats: [{ at: 2300, pose: "blink" }],
              spot: { x: 80, bottom: 13, height: 41 },
            },
          ],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.opening.keeperPerson",
              left: 24,
              right: 34,
              top: 5,
              at: 500,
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
              on: "the air",
              noShadow: "in the air",
              beats: [{ at: 300, pose: "basic" }],
              spot: { x: 58, bottom: 43, height: 27 },
            },
          ],
          cues: [{ at: 200, cue: "cackle" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.opening.youCant",
              voice: "shout",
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
      id: "our-keeper",
      panels: [
        {
          backdrop: "hearthhollow",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: -11, zoom: 1.3 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1600,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              spot: { x: 21, bottom: 13, height: 29 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "down",
              mood: "focus",
              turns: [{ at: 1800, facing: "left" }],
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
              right: 50,
              top: 3,
              at: 700,
            },
            {
              who: "ladle",
              line: "story.ch6.opening.stillUp",
              left: 5,
              right: 50,
              top: 30,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // Closer, by a cold hearth: what it did to the village.
      id: "no-fire",
      panels: [
        {
          backdrop: "hearthhollow",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 5, y: 0, zoom: 1.1 },
            to: { x: 7, y: 0, zoom: 1.15 },
            ms: 4600,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "left",
              turns: [{ at: 1500, facing: "right" }],
              mood: "hurt",
              spot: { x: 33, bottom: 17, height: 26 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 2700, pose: "skill1" }],
              spot: { x: 53, bottom: 17, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 74, bottom: 17, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.opening.notOneFire",
              left: 4,
              right: 62,
              top: 5,
              at: 500,
            },
            {
              who: "cindrake",
              line: "story.ch6.opening.getInLine",
              left: 42,
              right: 18,
              top: 5,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // The foot of the climb, under its old wax. "I'm going to fight the
      // sky." lands first; the last bubble waits a beat.
      id: "waxed-shut",
      panels: [
        {
          backdrop: "climb-shut",
          width: 1,
          ms: 7000,
          camera: {
            from: { x: -7, y: -5.5, zoom: 1.18 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 1800,
          },
          actors: [
            {
              who: "ladle",
              pose: "idle",
              facing: "right",
              spot: { x: 13, bottom: 13, height: 27 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              turns: [{ at: 5100, facing: "down" }],
              moods: [{ at: 5200, mood: "happy" }],
              beats: [{ at: 2900, pose: "skill1" }],
              spot: { x: 36, bottom: 13, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 89, bottom: 13, height: 38 },
            },
          ],
          cues: [{ at: 200, cue: "rockWind", volume: 0.6 }],
          bubbles: [
            {
              who: "ladle",
              line: "story.ch6.opening.waxedShut",
              left: 3,
              right: 68,
              top: 4,
              // Once the camera has Ladle: before, the tail met a candle.
              at: 1200,
            },
            {
              who: "cindrake",
              line: "story.ch6.opening.fightTheSky",
              left: 35,
              right: 40,
              top: 3,
              at: 3100,
            },
            {
              who: "cindrake",
              line: "story.ch6.opening.bravestTail",
              left: 35,
              right: 24,
              top: 21,
              at: 5300,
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
          ms: 5000,
          camera: {
            from: { x: -3, y: -3, zoom: 1.12 },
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
              turns: [{ at: 2600, facing: "left" }],
              mood: "hurt",
              beats: [{ at: 2600, pose: "blink" }],
              spot: { x: 66, bottom: 13, height: 48 },
            },
            { ...YOU_BY_THE_LOGS, beats: [{ at: 1200, pose: "basic" }] },
          ],
          cues: [
            { at: 900, cue: "logs" },
            { at: 2600, cue: "pyrandaSqueak" },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.opening.comingWithUs",
              left: 3,
              right: 60,
              top: 5,
              at: 500,
            },
            {
              who: "pyranda",
              line: "quips.pyranda.hide",
              left: 42,
              right: 3,
              top: 5,
              at: 2900,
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
          ms: 5400,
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
              beats: [{ at: 4200, pose: "blink" }],
              spot: { x: 66, bottom: 13, height: 48 },
            },
            YOU_BY_THE_LOGS,
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.opening.itLovesThat",
              left: 3,
              right: 54,
              top: 5,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.opening.inAdvance",
              voice: "small",
              left: 56,
              right: 3,
              top: 5,
              at: 2600,
            },
          ],
        },
      ],
    },
  ],
};
