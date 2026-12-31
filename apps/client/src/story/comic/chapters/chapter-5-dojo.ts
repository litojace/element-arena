/**
 * Chapter 5, after its first stage (T1): the page plan's `ch5.dojo`
 * (docs/story/read-through/chapter-5-english.md). On the Dojo's mats Lumoth
 * sees stars, and tells you what it is for; then the pond, where somebody
 * floats between two Echoes.
 */
import type { Comic, ComicActor, ComicPanel, ComicProp } from "../comic-types";

/** On the mats, its sunglasses knocked askew. */
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "sit",
  glasses: { pair: "gold", slipped: 0.3, crooked: -12 },
  spot: { x: 46, bottom: 14, height: 35 },
};

const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 76, bottom: 14, height: 38 },
};

const flyWithMe: ComicPanel = {
  backdrop: "dojo",
  width: 1,
  ms: 6200,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 2, y: 0, zoom: 1.08 },
    ms: 6000,
  },
  // (Three lines need the middle: YOU stand well off it, or one is over you.)
  actors: [
    { ...LUMOTH, mood: "dizzy", stars: true },
    { ...YOU, spot: { x: 83, bottom: 14, height: 38 } },
  ],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.dojo.flyWithMe",
      left: 24,
      right: 34,
      top: 3,
      at: 700,
    },
    {
      who: "lumoth",
      line: "story.ch5.dojo.wontTurnDown",
      left: 38,
      right: 24,
      top: 17,
      at: 2700,
    },
    {
      who: "lumoth",
      line: "story.ch5.dojo.palms",
      left: 40,
      right: 26,
      top: 31,
      at: 4400,
    },
  ],
};

/** Closer: the grin goes, and it looks down at its own glow. */
const nightLight: ComicPanel = {
  backdrop: "dojo",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 5, y: -2, zoom: 1.4 },
    to: { x: 6, y: -4, zoom: 1.5 },
    ms: 5400,
  },
  actors: [
    {
      ...LUMOTH,
      glasses: undefined,
      facing: "down",
      mood: "happy",
      moods: [{ at: 2700, mood: "normal" }],
      spot: { x: 45, bottom: 18, height: 36 },
    },
    // It tells YOU: the camera is not so close that YOU could be out of it.
    // (No name under YOU this close: it would leave the panel.)
    { ...YOU, tag: false, spot: { x: 71, bottom: 18, height: 38 } },
  ],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.dojo.nightLight",
      left: 6,
      right: 20,
      top: 4,
      at: 500,
    },
    {
      who: "lumoth",
      line: "story.ch5.dojo.noDark",
      left: 6,
      right: 20,
      top: 21,
      at: 2900,
    },
  ],
};

/** On toward the glow over the roofs. */
const soPretty: ComicPanel = {
  backdrop: "dojo",
  width: 1,
  ms: 4000,
  camera: {
    from: { x: 0, y: 0, zoom: 1.04 },
    to: { x: -4, y: 0, zoom: 1.08 },
    ms: 4000,
  },
  actors: [
    {
      ...LUMOTH,
      facing: "down",
      turns: [{ at: 500, facing: "right" }],
      mood: "normal",
    },
    YOU,
  ],
  cues: [{ at: 300, cue: "shimmer", volume: 0.5 }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.dojo.soPretty",
      left: 30,
      right: 20,
      top: 6,
      at: 900,
    },
  ],
};

/** Clear water over the feet of whoever wades there, or lies on it. */
const lap = (x: number, bottom: number, height: number): ComicProp => ({
  picture: "mirror-garden-float-lap",
  front: true,
  spot: { x, bottom, height },
});
const rings = (x: number, bottom: number, height: number): ComicProp => ({
  picture: "mirror-garden-float-rings",
  spot: { x, bottom, height },
});

/** Afloat, eyes shut, its head to the left. */
const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  mood: "happy",
  tilt: -82,
  afloat: true,
  noShadow: "in the water",
  spot: { x: 50, bottom: 24, height: 18 },
};

/** From the bank: somebody afloat, an Echo wading in from each side. */
const someoneInThePond: ComicPanel = {
  backdrop: "mirror-garden-bank",
  width: 1,
  ms: 5400,
  camera: {
    from: { x: 0, y: -5, zoom: 1.12 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 2600,
  },
  actors: [
    // First: the bubbles are its own, not its Echo's.
    {
      who: "lumoth",
      pose: "idle",
      facing: "up",
      glasses: { pair: "gold" },
      spot: { x: 14, bottom: 13.5, height: 40 },
    },
    SUNBARA,
    {
      who: "halcyra",
      echo: "dense",
      pose: "idle",
      facing: "right",
      noShadow: "in the water",
      begins: { x: -5 },
      legs: [{ at: 1200, ms: 3000, to: { x: 0 }, gait: "walk" }],
      on: "the water",
      spot: { x: 35.5, bottom: 24, height: 24 },
    },
    {
      who: "lumoth",
      echo: "dense",
      pose: "idle",
      facing: "left",
      noShadow: "in the water",
      begins: { x: 5 },
      legs: [{ at: 1200, ms: 3000, to: { x: 0 }, gait: "walk" }],
      on: "the water",
      spot: { x: 64.5, bottom: 24, height: 24 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "up",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 87, bottom: 13.5, height: 40 },
    },
  ],
  props: [
    rings(50, 16.9, 29.6),
    lap(50, 20.5, 5.9),
    lap(35.5, 21.5, 5.5),
    lap(64.5, 21.5, 5.5),
  ],
  cues: [{ at: 1300, cue: "wetSteps", volume: 0.4 }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.dojo.echoes",
      left: 3,
      right: 34,
      top: 3,
      at: 800,
    },
    {
      who: "lumoth",
      line: "story.ch5.dojo.wakeItUp",
      left: 3,
      right: 34,
      top: 20,
      at: 3000,
    },
  ],
};

/** Close over the water: Lumoth hovers; nobody has opened an eye. */
const notWorried: ComicPanel = {
  backdrop: "mirror-garden-pond",
  width: 1,
  ms: 4800,
  camera: {
    from: { x: -3, y: 1, zoom: 1.3 },
    to: { x: -3, y: 2, zoom: 1.36 },
    ms: 4600,
  },
  actors: [
    // One of the two from the page before, still there behind them.
    {
      who: "lumoth",
      echo: "dense",
      pose: "idle",
      facing: "left",
      noShadow: "in the water",
      on: "the water",
      spot: { x: 56.5, bottom: 50, height: 19 },
    },
    {
      ...SUNBARA,
      spot: { x: 38, bottom: 19, height: 27 },
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "left",
      afloat: true,
      noShadow: "painted",
      mood: "hurt",
      glasses: { pair: "gold" },
      on: "the air",
      spot: { x: 74, bottom: 26, height: 29 },
    },
  ],
  props: [
    rings(38, 8.3, 44.4),
    lap(38, 13.8, 8.9),
    lap(56.5, 48, 4.3),
    {
      picture: "mirror-garden-hover-shade",
      spot: { x: 74, bottom: 13, height: 14.4 },
    },
  ],
  cues: [{ at: 300, cue: "flutter", volume: 0.5 }],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.dojo.notWorried",
      left: 6,
      right: 46,
      top: 2,
      at: 500,
    },
    {
      who: "lumoth",
      line: "story.ch5.dojo.aBitWorried",
      left: 56,
      right: 3,
      top: 10,
      at: 2200,
    },
  ],
};

export const CHAPTER_5_DOJO: Comic = {
  id: "ch5.dojo",
  place: { after: "c5-t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.dojo.title",
  pages: [
    { id: "fly-with-me", panels: [flyWithMe] },
    { id: "night-light", panels: [nightLight] },
    { id: "so-pretty", panels: [soPretty] },
    { id: "someone-in-the-pond", panels: [someoneInThePond] },
    { id: "not-worried", panels: [notWorried] },
  ],
};
