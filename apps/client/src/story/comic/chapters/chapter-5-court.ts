/**
 * Chapter 5, after its fifth stage (T5): panel 9 of docs/story/chapter-5.md
 * on claude/story-design, in three pages. The Lancer's Court has gone quiet:
 * a stripe is burned across Sunbara's yuzu, the crossed lanes fade off the
 * floor, and Halcyra owns up. Sort of.
 */
import type { Comic, ComicActor, ComicPanel, ComicProp } from "../comic-types";
import { COURT_BOXES, COURT_COLUMN } from "../scenery/lancers-court-places";
import { FRAME } from "../scenery/vale-frame";

const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  mood: "happy",
  singed: true,
  spot: { x: 23, bottom: 16, height: 36 },
};
/** In the middle, where the lanes crossed. */
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 46, bottom: 17, height: 39 },
};
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 70, bottom: 19, height: 38 },
};

/** A height in the frame, in percent of the panel. */
const tall = (h: number) => (h / FRAME.h) * 100;
const COLUMN: ComicProp = {
  picture: "lancers-court-column",
  spot: { x: 87, bottom: 15.5, height: tall(COURT_COLUMN.h) },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  facing: "left",
  glasses: { pair: "gold" },
  noShadow: true,
  spot: {
    x: 87,
    bottom: 15.5 + tall(COURT_COLUMN.h - COURT_COLUMN.top),
    height: 21,
  },
};

/** The crossed lanes on the floor, still bright, then gone. */
const FADING_LANES: ComicProp = {
  picture: "lancers-court-lanes",
  spot: { x: 50, bottom: 0, height: tall(COURT_BOXES.lanes.h) },
  motion: { kind: "fade", at: 1500 },
};
/** The whole court, held: the shot the page before ended on. */
const WIDE: ComicPanel["camera"] = {
  from: { x: 0, y: 0, zoom: 1 },
  to: { x: 0, y: 0, zoom: 1 },
  ms: 1,
};

export const CHAPTER_5_COURT: Comic = {
  id: "ch5.court",
  place: { after: "c5-t5" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    {
      id: "yuzu",
      panels: [
        {
          backdrop: "lancers-court-soft",
          width: 1,
          ms: 3000,
          // On the yuzu, still smoking.
          camera: {
            from: { x: 66, y: -4, zoom: 2.5 },
            to: { x: 62, y: -4, zoom: 2.35 },
            ms: 3000,
          },
          actors: [SUNBARA],
          puffs: [
            { of: "steam", x: 22.6, bottom: 50, size: 11, at: 200, ms: 1500 },
            { of: "steam", x: 23.6, bottom: 50, size: 9, at: 1300, ms: 1600 },
          ],
          cues: [{ at: 150, cue: "sizzle" }],
          bubbles: [
            {
              who: "sunbara",
              line: "story.ch5.court.yuzusFine",
              left: 52,
              right: 4,
              top: 6,
              at: 900,
            },
          ],
        },
      ],
    },
    {
      id: "twice-now",
      panels: [
        {
          backdrop: "lancers-court",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 14, y: -15, zoom: 1.5 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 1500,
          },
          actors: [SUNBARA, YOU, LUMOTH, HALCYRA],
          props: [COLUMN, FADING_LANES],
          bubbles: [
            {
              who: "halcyra",
              line: "story.ch5.court.twiceNow",
              left: 26,
              right: 6,
              top: 6,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      id: "duel-me",
      panels: [
        {
          backdrop: "lancers-court",
          width: 1,
          ms: 3400,
          camera: WIDE,
          actors: [SUNBARA, YOU, LUMOTH, HALCYRA],
          props: [COLUMN],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch5.court.meABit",
              left: 68,
              right: 3,
              top: 4,
              at: 400,
            },
            {
              who: "halcyra",
              line: "story.ch5.court.duelMe",
              left: 8,
              right: 34,
              top: 20,
              at: 1500,
            },
          ],
        },
      ],
    },
  ],
};
