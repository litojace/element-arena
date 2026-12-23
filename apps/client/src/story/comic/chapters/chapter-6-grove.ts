/**
 * Chapter 6, on S2's own stop: panel 8a of docs/story/chapter-6.md on
 * claude/story-design. Pyranda counts its chestnuts, one for each brave day;
 * Puff looks elsewhere, then owns up; and three Echoes have the last one.
 */
import type { Comic, PictureProp } from "../comic-types";

const HEAP: PictureProp = {
  picture: "hearthhollow-chestnuts",
  spot: { x: 24, bottom: 7, height: 21 },
  front: true,
};

export const CHAPTER_6_GROVE: Comic = {
  id: "ch6.grove",
  place: { before: "c6-s2" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.grove.title",
  pages: [
    {
      // What they are to it, before one is gone.
      id: "one-a-day",
      panels: [
        {
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 1, zoom: 1.1 },
            to: { x: 0, y: 2, zoom: 1.06 },
            ms: 4600,
          },
          props: [
            HEAP,
            {
              picture: "festival-chestnut",
              spot: { x: 35.5, bottom: 14, height: 9 },
              front: true,
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "happy",
              moods: [{ at: 2500, mood: "focus" }],
              spot: { x: 48, bottom: 13, height: 37 },
            },
          ],
          cues: [{ at: 300, cue: "nut", volume: 0.6 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.oneADay",
              left: 26,
              right: 2,
              top: 2,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.square.alwaysFortySeven",
              left: 26,
              right: 2,
              top: 20,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      id: "forty-six",
      panels: [
        {
          // Panel 8a · close · eye level · 4 s.
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 4400,
          },
          props: [HEAP],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1700, mood: "hurt" }],
              spot: { x: 48, bottom: 13, height: 41 },
            },
            {
              // Looking anywhere else, a little warm.
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              turns: [{ at: 2900, facing: "left" }],
              spot: { x: 77, bottom: 13, height: 24 },
            },
          ],
          puffs: [
            {
              of: "steam",
              x: 80,
              bottom: 38,
              size: 15,
              at: 1900,
              ms: 1500,
              blow: 30,
            },
          ],
          cues: [{ at: 1500, cue: "nut" }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.fortySix",
              left: 3,
              right: 43,
              top: 3,
              at: 400,
            },
            {
              who: "pyranda",
              line: "story.ch6.square.onlyFortySix",
              voice: "small",
              left: 3,
              right: 43,
              top: 24,
              at: 1800,
            },
            {
              who: "puff",
              line: "story.ch6.square.roastIt",
              left: 60,
              right: 3,
              top: 20,
              at: 3100,
            },
          ],
        },
      ],
    },
    {
      // Puff, close: a would-be dragon owns up.
      id: "a-dragon",
      panels: [
        {
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: -10, y: -3, zoom: 1.24 },
            to: { x: -13, y: -4, zoom: 1.32 },
            ms: 4400,
          },
          actors: [
            {
              who: "puff",
              pose: "idle",
              facing: "left",
              mood: "focus",
              beats: [{ at: 1900, pose: "basic" }],
              moods: [{ at: 2300, mood: "hurt" }],
              spot: { x: 68, bottom: 15, height: 30 },
            },
          ],
          puffs: [
            {
              of: "steam",
              x: 60,
              bottom: 26,
              size: 20,
              at: 1950,
              ms: 1500,
              blow: -40,
              front: true,
            },
          ],
          sounds: [
            {
              text: "pff",
              x: 45,
              bottom: 36,
              tilt: -6,
              size: "soft",
              at: 1950,
              drift: true,
            },
          ],
          cues: [{ at: 1900, cue: "puff" }],
          bubbles: [
            {
              who: "puff",
              line: "story.ch6.square.aDragon",
              left: 20,
              right: 40,
              top: 5,
              at: 400,
            },
            {
              who: "puff",
              line: "story.ch6.square.cameOutDamp",
              left: 20,
              right: 40,
              top: 28,
              at: 2800,
            },
          ],
        },
      ],
    },
    {
      // Between the trees: three of Pyranda, and the forty-seventh.
      id: "playing-catch",
      panels: [
        {
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 5000,
          },
          props: [
            {
              picture: "festival-chestnut",
              spot: { x: 65, bottom: 46, height: 7 },
              slide: { from: { x: -14, y: 6 }, at: 400, ms: 1400 },
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 33, bottom: 13, height: 37 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              echo: true,
              beats: [{ at: 300, pose: "basic" }],
              spot: { x: 47, bottom: 25, height: 22 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              echo: true,
              beats: [{ at: 1700, pose: "basic" }],
              spot: { x: 59, bottom: 25, height: 22 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              echo: true,
              beats: [{ at: 3100, pose: "basic" }],
              spot: { x: 71, bottom: 25, height: 22 },
            },
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 500, pose: "jump" }],
              spot: { x: 15, bottom: 13, height: 24 },
            },
          ],
          cues: [
            { at: 400, cue: "copyGiggle", volume: 0.5 },
            { at: 1800, cue: "nut", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "puff",
              line: "story.ch6.square.playingCatch",
              left: 3,
              right: 66,
              top: 4,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.square.neverThrow",
              left: 36,
              right: 20,
              top: 4,
              at: 2700,
            },
          ],
        },
      ],
    },
  ],
};
