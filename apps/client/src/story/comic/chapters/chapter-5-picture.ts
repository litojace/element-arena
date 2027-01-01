/**
 * Chapter 5, after its fourth stage (T4): the page plan's `ch5.picture`
 * (docs/story/read-through/chapter-5-english.md). The one photo comes out
 * all white, which is why Halcyra has business with Prismell too; and down
 * the street somebody is doing Halcyra, with bigger lights.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  mood: "happy",
  spot: { x: 12, bottom: 14, height: 36 },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  glasses: { pair: "gold" },
  spot: { x: 30, bottom: 14, height: 36 },
};
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  spot: { x: 50, bottom: 14, height: 39 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 84, bottom: 14, height: 40 },
};

/** Close: four heads over one photo, and nothing on it. */
const allWhite: ComicPanel = {
  backdrop: "promenade-soft",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 0, y: -1, zoom: 1.08 },
    ms: 5000,
  },
  actors: [
    {
      ...SUNBARA,
      facing: "right",
      spot: { x: 10.5, bottom: 14, height: 44 },
    },
    {
      ...LUMOTH,
      facing: "left",
      headLean: -16,
      spot: { x: 53, bottom: 14, height: 44 },
    },
    {
      ...HALCYRA,
      facing: "left",
      headLean: -13,
      spot: { x: 71, bottom: 14, height: 47 },
    },
    {
      ...YOU,
      facing: "left",
      spot: { x: 89, bottom: 14, height: 43 },
    },
    {
      who: "gilt",
      pose: "idle",
      facing: "down",
      glasses: { pair: "mint" },
      spot: { x: 28, bottom: 14, height: 34 },
    },
  ],
  props: [
    {
      picture: "photo-print",
      front: true,
      tilt: -5,
      spot: { x: 36.3, bottom: 13.4, height: 24 },
      motion: { kind: "wobble", at: 500 },
    },
  ],
  cues: [{ at: 300, cue: "flutter", volume: 0.6 }],
  bubbles: [
    {
      who: "gilt",
      line: "story.ch5.picture.allWhite",
      left: 3,
      right: 50,
      top: 2,
      at: 900,
    },
    {
      who: "lumoth",
      line: "story.ch5.picture.iLookGreat",
      left: 52,
      right: 20,
      top: 9,
      at: 3500,
    },
  ],
};

/** Held up to the Glare by its beak, and still nothing on it; then at you. */
const thatsOnce: ComicPanel = {
  backdrop: "promenade-wide",
  width: 1,
  ms: 6800,
  camera: {
    from: { x: 3, y: -5.5, zoom: 1.2 },
    to: { x: -2, y: -1, zoom: 1.08 },
    at: 2600,
    ms: 1800,
  },
  actors: [
    { ...SUNBARA, facing: "right" },
    { ...LUMOTH, facing: "right" },
    {
      ...HALCYRA,
      facing: "right",
      has: { picture: "photo-print", x: 47, up: 8, width: 24, tilt: 7 },
      begins: { x: -7 },
      legs: [{ at: 3300, ms: 800, to: { x: 0 }, gait: "walk" }],
      spot: { ...HALCYRA.spot, x: HALCYRA.spot.x + 7 },
    },
    { ...YOU, facing: "left" },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.picture.notOnePhoto",
      left: 26,
      right: 14,
      top: 3,
      at: 700,
    },
    {
      who: "halcyra",
      line: "story.ch5.picture.thatsOnce",
      left: 16,
      right: 16,
      top: 20,
      at: 3700,
    },
  ],
};

/** Three long beams sweep over the roofs, one after another. */
const doingYou: ComicPanel = {
  backdrop: "promenade-lances",
  width: 1,
  ms: 4600,
  shake: { at: 700, strength: "light" },
  camera: {
    from: { x: -10, y: -8, zoom: 1.24 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 1100,
    ms: 1600,
  },
  actors: [
    { ...SUNBARA, facing: "right" },
    { ...LUMOTH, facing: "right" },
    { ...HALCYRA, facing: "left" },
    { ...YOU, facing: "right", spot: { x: 70, bottom: 14, height: 40 } },
  ],
  cues: [
    { at: 500, cue: "glassRise", volume: 0.7 },
    { at: 700, cue: "sizzle", volume: 0.6 },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.picture.doingYou",
      left: 3,
      right: 42,
      top: 3,
      // Once the camera has come round to who speaks.
      at: 2200,
    },
  ],
};

/** Closer: it has turned round, and it has seen them. */
const anEchoOfMe: ComicPanel = {
  backdrop: "promenade-lances",
  width: 1,
  ms: 4200,
  camera: {
    from: { x: -9, y: 1, zoom: 1.18 },
    to: { x: -13, y: -1, zoom: 1.27 },
    ms: 4000,
  },
  actors: [
    {
      ...HALCYRA,
      facing: "left",
      turns: [{ at: 500, facing: "right" }],
      beats: [{ at: 900, pose: "jump" }],
    },
    // Where YOU stood a page before; it turns round to YOU.
    {
      ...YOU,
      tag: false,
      facing: "left",
      spot: { x: 72, bottom: 14, height: 40 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.picture.anEchoOfMe",
      left: 12,
      right: 26,
      top: 4,
      at: 1100,
    },
  ],
};

/** The Echo Captain on the court, a lance gathering at its beak. */
const theyPickThingsUp: ComicPanel = {
  backdrop: "lancers-court",
  width: 1,
  ms: 6600,
  camera: {
    from: { x: -4, y: -10.5, zoom: 1.3 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 900,
    ms: 1500,
  },
  actors: [
    {
      ...HALCYRA,
      facing: "left",
      spot: { x: 88, bottom: 14, height: 40 },
    },
    {
      who: "halcyra",
      echo: true,
      pose: "idle",
      facing: "left",
      spot: { x: 61, bottom: 24, height: 27 },
    },
    { ...SUNBARA, facing: "right" },
    { ...YOU, facing: "right", spot: { x: 31, bottom: 14, height: 40 } },
  ],
  props: [
    {
      picture: "prism-lance-spark",
      front: true,
      spot: { x: 54.6, bottom: 24.5, height: 26 },
      motion: { kind: "brighten", at: 900 },
    },
  ],
  cues: [{ at: 500, cue: "glassRise" }],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.picture.pickThingsUp",
      left: 3,
      right: 44,
      top: 3,
      at: 1700,
    },
    {
      who: "halcyra",
      line: "story.ch5.picture.illWatch",
      left: 58,
      right: 2,
      top: 10,
      at: 4200,
    },
  ],
};

export const CHAPTER_5_PICTURE: Comic = {
  id: "ch5.picture",
  place: { after: "c5-t4" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.picture.title",
  pages: [
    { id: "all-white", panels: [allWhite] },
    { id: "thats-once", panels: [thatsOnce] },
    { id: "doing-you", panels: [doingYou] },
    { id: "an-echo-of-me", panels: [anEchoOfMe] },
    { id: "they-pick-things-up", panels: [theyPickThingsUp] },
  ],
};
