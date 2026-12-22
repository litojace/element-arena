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
  spot: {
    x: 87,
    bottom: 15.5 + tall(COURT_COLUMN.h - COURT_COLUMN.top) - 0.8,
    height: 21,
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
    to: { x: 58, y: 0, zoom: 2.15 },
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
  ms: 5600,
  camera: {
    from: { x: 14, y: -15, zoom: 1.5 },
    to: { x: 0, y: 3, zoom: 1.06 },
    ms: 1500,
  },
  actors: [SUNBARA, YOU, LUMOTH, HALCYRA],
  props: [COLUMN, FADING_LANES],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.court.twiceNow",
      left: 24,
      right: 4,
      top: 3,
      at: 1800,
    },
    {
      who: "halcyra",
      line: "story.ch5.court.mainCharacter",
      left: 24,
      right: 22,
      top: 19,
      at: 3900,
    },
  ],
};

/** On the two of them: Lumoth up on its column, proud; Halcyra, not. */
const meABit: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 3800,
  camera: {
    from: { x: 0, y: 3, zoom: 1.06 },
    to: { x: -12, y: 4, zoom: 1.25 },
    ms: 900,
  },
  actors: [
    SUNBARA,
    { ...YOU, tag: undefined },
    { ...LUMOTH, mood: "happy" },
    {
      ...HALCYRA,
      turns: [{ at: 1900, facing: "right" }],
      moods: [{ at: 1900, mood: "focus" }],
    },
  ],
  props: [COLUMN],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.court.meABit",
      left: 56,
      right: 2,
      top: 2,
      at: 1000,
    },
    {
      who: "halcyra",
      line: "story.ch5.court.itWasNot",
      left: 34,
      right: 38,
      top: 18,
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
    { ...YOU, spot: { x: 34, bottom: 13, height: 43 } },
    { ...HALCYRA, mood: "focus", spot: { x: 66, bottom: 9, height: 42 } },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.court.walkingInWith",
      left: 12,
      right: 6,
      top: 3,
      at: 700,
    },
    {
      who: "halcyra",
      line: "story.ch5.court.duelMe",
      left: 18,
      right: 12,
      top: 20,
      at: 3500,
    },
  ],
};

export const CHAPTER_5_COURT: Comic = {
  id: "ch5.court",
  place: { after: "c5-t5" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    { id: "yuzu", panels: [yuzu] },
    { id: "twice-now", panels: [twiceNow] },
    { id: "me-a-bit", panels: [meABit] },
    { id: "duel-me", panels: [duelMe] },
  ],
};
