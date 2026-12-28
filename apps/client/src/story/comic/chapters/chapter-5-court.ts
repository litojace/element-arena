/**
 * Chapter 5, after its fifth stage (T5): the page plan's `ch5.court`
 * (docs/story/read-through/chapter-5-english.md). The Lancer's Court has
 * gone quiet: a stripe is burned across Sunbara's yuzu, the crossed lanes
 * fade off the floor, and Halcyra owns up. Sort of.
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
  spot: { x: 46, bottom: 16, height: 39 },
};
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 87, bottom: 16, height: 38 },
};

/** A height in the frame, in percent of the panel. */
const tall = (h: number) => (h / FRAME.h) * 100;
const COLUMN: ComicProp = {
  picture: "lancers-court-column",
  spot: { x: 67, bottom: 15.5, height: tall(COURT_COLUMN.h) },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  facing: "left",
  glasses: { pair: "gold" },
  on: "the column",
  spot: {
    x: 67,
    bottom: 15.5 + tall(COURT_COLUMN.h - COURT_COLUMN.top) - 0.8,
    height: 18.5,
  },
};

/** The crossed lanes on the floor, still bright, then gone. */
const FADING_LANES: ComicProp = {
  picture: "lancers-court-lanes",
  spot: { x: 50, bottom: 0, height: tall(COURT_BOXES.lanes.h) },
  motion: { kind: "fade", at: 1500 },
};
/** On the yuzu, still smoking. */
const yuzu: ComicPanel = {
  backdrop: "lancers-court-soft",
  width: 1,
  ms: 4600,
  camera: {
    from: { x: 66, y: 1, zoom: 2.4 },
    to: { x: 57, y: 0, zoom: 2.15 },
    ms: 4400,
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
      line: "story.ch5.court.toasted",
      left: 50,
      right: 3,
      top: 2,
      at: 900,
    },
    {
      who: "sunbara",
      line: "story.ch5.court.yuzusFine",
      left: 50,
      right: 4,
      top: 24,
      at: 2700,
    },
  ],
};

const twiceNow: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 4600,
  camera: {
    from: { x: 14, y: -17, zoom: 1.5 },
    to: { x: 0, y: 3, zoom: 1.06 },
    ms: 1500,
  },
  actors: [SUNBARA, YOU, LUMOTH, HALCYRA],
  props: [COLUMN, FADING_LANES],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.court.twiceNow",
      left: 44,
      right: 2,
      top: 3,
      at: 1800,
    },
  ],
};

/** It looks away, and gives in. (A page of its own: with the line before it,
 *  its tail would cross Lumoth's face.) */
const mainCharacter: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 3800,
  camera: {
    from: { x: 0, y: 3, zoom: 1.06 },
    to: { x: -4, y: 1, zoom: 1.1 },
    ms: 1600,
  },
  actors: [
    SUNBARA,
    YOU,
    LUMOTH,
    {
      ...HALCYRA,
      turns: [
        { at: 200, facing: "down" },
        { at: 1700, facing: "left" },
      ],
    },
  ],
  props: [COLUMN],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.court.mainCharacter",
      left: 60,
      right: 2,
      top: 8,
      at: 800,
    },
  ],
};

/** On the two of them: Lumoth up on its column, proud; Halcyra, not. */
const meABit: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 3800,
  camera: {
    from: { x: -4, y: 1, zoom: 1.1 },
    to: { x: -10, y: -3.5, zoom: 1.2 },
    ms: 900,
  },
  actors: [
    SUNBARA,
    YOU,
    { ...LUMOTH, mood: "happy" },
    {
      ...HALCYRA,
      turns: [{ at: 1900, facing: "down" }],
      moods: [{ at: 1900, mood: "focus" }],
    },
  ],
  props: [COLUMN],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.court.meABit",
      left: 28,
      right: 30,
      top: 2,
      at: 1000,
    },
    {
      who: "halcyra",
      line: "story.ch5.court.itWasNot",
      left: 72,
      right: 2,
      top: 12,
      at: 2300,
    },
  ],
};

/** Closer. It means this one. */
const duelMe: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 6000,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 0, y: -3, zoom: 1.1 },
    ms: 5600,
  },
  actors: [
    { ...YOU, spot: { x: 34, bottom: 13.5, height: 43 } },
    { ...HALCYRA, spot: { x: 66, bottom: 13.5, height: 42 } },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.court.walkingInWith",
      left: 36,
      right: 6,
      top: 3,
      at: 700,
    },
    {
      who: "halcyra",
      line: "story.ch5.court.duelMe",
      left: 40,
      right: 8,
      top: 24,
      at: 3500,
    },
  ],
};

export const CHAPTER_5_COURT: Comic = {
  id: "ch5.court",
  place: { after: "c5-t5" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.court.title",
  pages: [
    { id: "yuzu", panels: [yuzu] },
    { id: "twice-now", panels: [twiceNow] },
    { id: "main-character", panels: [mainCharacter] },
    { id: "me-a-bit", panels: [meABit] },
    { id: "duel-me", panels: [duelMe] },
  ],
};
