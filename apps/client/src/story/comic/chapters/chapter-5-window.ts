/**
 * Chapter 5, after its second side stop (S2): the page plan's `ch5.window`
 * (docs/story/read-through/chapter-5-english.md). Halcyra has its lens back,
 * and shows you through it what Prismell once made of it. The story can be
 * read without this one.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 63, bottom: 13.5, height: 42 },
};
/** The lens, and how Halcyra has it: the end of its handle under the near
 *  wing, the glass up at its chest. (A thing in hand is never mirrored:
 *  facing left, its handle turns.) */
const LENS = { picture: "polish-lens", width: 25 } as const;
const IN_WING = {
  right: { ...LENS, tucked: true, x: 4.6, up: -5.5, tilt: 125 },
  left: { ...LENS, tucked: true, x: 3, up: -3.5, tilt: -25 },
} as const;
/** When the lens goes from one to the other. */
const HANDED_OVER = 1500;

/** The lens for the show. The sunglasses, it is keeping. */
const aDeal: ComicPanel = {
  backdrop: "promenade-door-trinket",
  width: 1,
  ms: 5400,
  camera: {
    from: { x: 0, y: -4, zoom: 1.14 },
    to: { x: 0, y: 0, zoom: 1.03 },
    at: 1900,
    ms: 2200,
  },
  actors: [
    {
      who: "trinket",
      pose: "idle",
      mood: "happy",
      facing: "right",
      glasses: { pair: "coral" },
      has: {
        ...LENS,
        x: 40,
        up: 9,
        width: 23,
        tilt: 192,
        until: HANDED_OVER,
      },
      on: "the step",
      spot: { x: 43, bottom: 15.5, height: 29 },
    },
    { ...HALCYRA, has: { ...IN_WING.left, from: HANDED_OVER } },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      spot: { x: 85, bottom: 13.5, height: 42 },
    },
  ],
  cues: [{ at: HANDED_OVER, cue: "glassTink" }],
  bubbles: [
    {
      who: "trinket",
      line: "story.ch5.window.aDeal",
      left: 12,
      right: 26,
      top: 4,
      at: 2100,
    },
  ],
};

/** Through it: Halcyra is at your side, out of the picture. */
const theKingfisher: ComicPanel = {
  backdrop: "promenade-lens",
  width: 1,
  ms: 7400,
  camera: {
    from: { x: 0, y: -8, zoom: 1.22 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 500,
    ms: 1900,
  },
  actors: [
    {
      ...HALCYRA,
      facing: "right",
      noShadow: "cut off",
      spot: { x: 14, bottom: -9, height: 54 },
    },
  ],
  cues: [{ at: 700, cue: "crystalChime", volume: 0.7 }],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.window.theKingfisher",
      left: 3,
      right: 56,
      top: 2,
      at: 1900,
    },
    {
      who: "halcyra",
      line: "story.ch5.window.shine",
      left: 3,
      right: 56,
      top: 22,
      at: 4300,
    },
  ],
};

/** A moment first. It isn't looking at anybody. */
const obviously: ComicPanel = {
  backdrop: "promenade-soft",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.04 },
    to: { x: 0, y: -2, zoom: 1.12 },
    ms: 5400,
  },
  actors: [
    {
      ...HALCYRA,
      facing: "right",
      has: IN_WING.right,
      // Head down, to the lens: it has no softer look than its own brow.
      headLean: 18.5,
      spot: { x: 45, bottom: 7, height: 56 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.window.obviously",
      left: 10,
      right: 10,
      top: 4,
      at: 1900,
    },
  ],
};

export const CHAPTER_5_WINDOW: Comic = {
  id: "ch5.window",
  place: { after: "c5-s2" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.window.title",
  pages: [
    { id: "a-deal", panels: [aDeal] },
    { id: "the-kingfisher", panels: [theKingfisher] },
    { id: "obviously", panels: [obviously] },
  ],
};
