/**
 * Chapter 6 after "Embers" (T2): panels 6 and 7 of docs/story/chapter-6.md
 * on claude/story-design. Lumiwick won't come down; one ember stays warm in
 * a tail; and Lumoth, who flew up to it, says what it does up there.
 */
import type { Comic, ComicActor, ComicProp } from "../comic-types";

/** Who stands where in the canyon, on both of its pages. */
const ROCK: ComicProp = {
  picture: "sandstorm-rock",
  spot: { x: 30, bottom: 12, height: 20 },
};
const LUMIWICK_UP_THERE: ComicActor = {
  who: "lumiwick",
  pose: "idle",
  mood: "happy",
  edged: true,
  on: "the air",
  noShadow: "in the air",
  spot: { x: 87, bottom: 55, height: 14 },
};
const CINDRAKE_ON_THE_ROCK: ComicActor = {
  who: "cindrake",
  pose: "idle",
  facing: "right",
  mood: "focus",
  on: "the rock",
  spot: { x: 30, bottom: 29, height: 36 },
};
const YOU_BY_THE_ROCK: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  // Beside Lumiwick, not under it: its bubble hung over YOU like your own.
  spot: { x: 67.5, bottom: 13, height: 34 },
};

export const CHAPTER_6_WALL: Comic = {
  id: "ch6.wall",
  place: { after: "c6-t2" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.wall.title",
  pages: [
    {
      // The embers are out; and somebody enjoyed the show.
      id: "nice-dodging",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3600,
          },
          props: [ROCK],
          actors: [
            CINDRAKE_ON_THE_ROCK,
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 53, bottom: 13, height: 34 },
            },
            {
              ...LUMIWICK_UP_THERE,
              spot: { x: 87, bottom: 50, height: 15 },
              beats: [{ at: 700, pose: "basic" }],
            },
            YOU_BY_THE_ROCK,
          ],
          cues: [{ at: 600, cue: "cackle", volume: 0.7 }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.canyon.niceDodging",
              left: 58,
              right: 7,
              top: 1,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Panel 6 · wide · low angle · 4 s, pushing in a little on Pyranda.
      id: "say-that",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 1, zoom: 1.03 },
            to: { x: 1, y: -1, zoom: 1.08 },
            ms: 3600,
          },
          props: [
            ROCK,
            {
              picture: "festival-ember",
              spot: { x: 9, bottom: 9, height: 15 },
              slide: { from: { x: 5, y: -62 }, at: 0, ms: 2600 },
              until: 2700,
              over: 1200,
              front: true,
            },
            {
              picture: "festival-ember",
              spot: { x: 82, bottom: 22, height: 9 },
              slide: { from: { x: 4, y: -56 }, at: 700, ms: 2800 },
              at: 700,
              until: 3500,
              over: 900,
            },
          ],
          actors: [
            {
              ...LUMIWICK_UP_THERE,
              beats: [{ at: 1500, pose: "basic" }],
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 53, bottom: 13, height: 34 },
            },
            { ...CINDRAKE_ON_THE_ROCK, beats: [{ at: 500, pose: "basic" }] },
            YOU_BY_THE_ROCK,
          ],
          cues: [
            { at: 2400, cue: "sizzle" },
            { at: 3400, cue: "sizzle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.sayThat",
              voice: "shout",
              left: 3,
              right: 66,
              top: 4,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.canyon.noThankYou",
              voice: "shout",
              left: 68,
              right: 4,
              top: 2,
              at: 1500,
            },
          ],
        },
      ],
    },
    {
      // …and what it looks at, over their heads.
      id: "past-us",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 1, y: -1, zoom: 1.08 },
            to: { x: 2, y: -3, zoom: 1.12 },
            ms: 3600,
          },
          props: [ROCK],
          actors: [
            LUMIWICK_UP_THERE,
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 53, bottom: 13, height: 34 },
            },
            CINDRAKE_ON_THE_ROCK,
            YOU_BY_THE_ROCK,
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.rude",
              left: 3,
              right: 62,
              top: 4,
              at: 300,
            },
            {
              who: "pyranda",
              line: "story.ch6.canyon.pastUs",
              left: 40,
              right: 24,
              top: 18,
              at: 1300,
            },
          ],
        },
      ],
    },
    {
      // The last ember, up off the sand and into a tail: it keeps glowing.
      id: "still-warm",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 4800,
          camera: {
            from: { x: 0, y: -4, zoom: 1.2 },
            to: { x: -3, y: -6, zoom: 1.28 },
            ms: 4800,
          },
          props: [
            {
              picture: "festival-ember",
              spot: { x: 66.5, bottom: 40, height: 12 },
              slide: { from: { x: 6, y: 30 }, at: 1500, ms: 1200 },
              front: true,
            },
          ],
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 30, bottom: 14, height: 38 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 2700, mood: "happy" }],
              spot: { x: 62, bottom: 14, height: 38 },
            },
          ],
          cues: [
            { at: 200, cue: "sizzle", volume: 0.5 },
            { at: 2600, cue: "pyrandaSqueak", semitones: 3 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.dontBother",
              left: 4,
              right: 56,
              top: 5,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.canyon.likesMyTail",
              left: 50,
              right: 8,
              top: 5,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Panel 7 · wide · slightly low · night: up to keep it company.
      id: "company",
      panels: [
        {
          backdrop: "wish-wall-night",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -8, zoom: 1.2 },
            to: { x: 0, y: 9, zoom: 1.2 },
            ms: 4600,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.4,
              edged: true,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 71, bottom: 74, height: 9 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "right",
              on: "the air",
              noShadow: "in the air",
              begins: { x: -30, up: -44 },
              legs: [{ at: 1500, ms: 2600, to: { x: 0, up: 0 } }],
              spot: { x: 59, bottom: 66, height: 13 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              begins: { x: 30 },
              legs: [{ at: 600, ms: 3600, to: { x: 0 }, gait: "walk" }],
              spot: { x: 20, bottom: 20, height: 28 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 76,
              bottom: 40,
              tilt: -4,
              size: "soft",
              at: 500,
              until: 1100,
            },
          ],
          cues: [
            { at: 100, cue: "paper" },
            { at: 500, cue: "mm", semitones: 9, cutAfter: 700, volume: 0.6 },
            { at: 1600, cue: "flutter" },
          ],
          caption: "story.ch6.wall.company",
          captionAt: 2400,
        },
      ],
    },
    {
      // First light: Lumoth is back down, and awake again.
      id: "so-i-came",
      panels: [
        {
          backdrop: "wish-wall-daybreak",
          width: 1,
          ms: 5400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 5400,
          },
          actors: [
            {
              who: "lumoth",
              pose: "sit",
              facing: "right",
              mood: "dizzy",
              moods: [{ at: 1500, mood: "normal" }],
              comes: { at: 200, ms: 900 },
              spot: { x: 34, bottom: 14, height: 33 },
            },
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              comes: { at: 200, ms: 900 },
              spot: { x: 62, bottom: 14, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              comes: { at: 200, ms: 900 },
              spot: { x: 81, bottom: 14, height: 36 },
            },
          ],
          cues: [{ at: 700, cue: "smallYawn" }],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch6.wall.sunbaraStayed",
              left: 8,
              right: 36,
              top: 3,
              at: 1500,
            },
            {
              who: "lumoth",
              line: "story.ch6.wall.aloneInTheDark",
              left: 8,
              right: 36,
              top: 20,
              at: 3300,
            },
          ],
        },
      ],
    },
    {
      // …and at first light, back at its foot, up all night.
      id: "one-spot",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: -4, zoom: 1.14 },
            ms: 4600,
          },
          actors: [
            {
              who: "lumoth",
              pose: "sit",
              facing: "right",
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              spot: { x: 62, bottom: 14, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 81, bottom: 14, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch6.wall.oneSpot",
              left: 3,
              right: 32,
              top: 3,
              at: 500,
            },
            {
              who: "lumoth",
              line: "story.ch6.wall.hummedAtMe",
              left: 3,
              right: 32,
              top: 19,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // Cindrake has caught up; somebody says what it means.
      id: "it-knows",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: -4, zoom: 1.12 },
            to: { x: 0, y: 1, zoom: 1.04 },
            ms: 5000,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.4,
              edged: true,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 94, bottom: 80, height: 8 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              begins: { x: -30 },
              legs: [{ at: 0, ms: 900, to: { x: 0 }, gait: "run" }],
              spot: { x: 24, bottom: 14, height: 37 },
            },
            {
              who: "lumoth",
              pose: "sit",
              facing: "right",
              mood: "happy",
              spot: { x: 42, bottom: 14, height: 33 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 63, bottom: 14, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 83, bottom: 14, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.wall.itKnows",
              left: 3,
              right: 66,
              top: 4,
              at: 900,
            },
            {
              who: "pyranda",
              line: "story.ch6.wall.orWorried",
              left: 50,
              right: 14,
              top: 4,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // The plan: five embers, by tail.
      id: "five-embers",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 5400,
          camera: {
            from: { x: 0, y: -2, zoom: 1.05 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 5400,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 17, bottom: 14, height: 37 },
            },
            {
              who: "pyranda",
              has: { picture: "festival-ember", x: -30, up: 30, width: 20 },
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 52, bottom: 14, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 82, bottom: 14, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.wall.goingUp",
              left: 3,
              right: 66,
              top: 5,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.wall.takesFive",
              left: 38,
              right: 22,
              top: 5,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // …and two who want them too.
      id: "walk-with-me",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: -4, zoom: 1.12 },
            to: { x: 0, y: -5.5, zoom: 1.18 },
            ms: 4400,
          },
          actors: [
            {
              who: "pyranda",
              has: { picture: "festival-ember", x: -30, up: 30, width: 20 },
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 46, bottom: 14, height: 37 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              mood: "happy",
              echo: "dense",
              comes: { at: 300, ms: 900 },
              spot: { x: 69, bottom: 20, height: 28 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "left",
              mood: "happy",
              echo: "dense",
              comes: { at: 900, ms: 900 },
              // Between the candles and a painted pebble, which read as a shoe.
              spot: { x: 83.5, bottom: 20, height: 26 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 20, bottom: 14, height: 36 },
            },
          ],
          cues: [{ at: 500, cue: "copyGiggle", volume: 0.5 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.wall.walkWithMe",
              left: 32,
              right: 30,
              top: 6,
              at: 1500,
            },
          ],
        },
      ],
    },
  ],
};
