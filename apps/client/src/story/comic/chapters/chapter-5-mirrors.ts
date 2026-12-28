/**
 * Chapter 5, after its third stage (T3): the page plan's `ch5.mirrors`
 * (docs/story/read-through/chapter-5-english.md). The last mirror throws a
 * rainbow on the hedge, one of its bands gray; the Glare swells and takes
 * it between the pages, so a still reader sees it come and go too. Madame
 * Sunny tells what everybody saw. Then through, to a street that is full.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** By the hedge, looking up at what lies on it. */
const WALTZ: ComicActor = {
  who: "waltz",
  pose: "idle",
  facing: "left",
  glasses: { pair: "mint" },
  spot: { x: 47, bottom: 14, height: 27 },
};
const MADAME_SUNNY: ComicActor = {
  who: "madameSunny",
  pose: "idle",
  facing: "left",
  glasses: { pair: "lilac" },
  spot: { x: 67, bottom: 14, height: 29 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 87, bottom: 14, height: 37 },
};

/** The hedge and everyone before it, the whole garden wide. */
const HEDGE = { x: 0, y: 0, zoom: 1.02 } as const;

const rainbow: ComicPanel = {
  backdrop: "mirror-garden-rainbow",
  width: 1,
  ms: 6400,
  camera: {
    from: { x: 9, y: -7, zoom: 1.22 },
    to: HEDGE,
    at: 1500,
    ms: 1900,
  },
  actors: [
    { ...WALTZ, beats: [{ at: 2500, pose: "jump" }] },
    MADAME_SUNNY,
    YOU,
  ],
  cues: [{ at: 1900, cue: "glassChime" }],
  bubbles: [
    {
      who: "waltz",
      line: "story.ch5.mirrors.aRainbow",
      left: 36,
      right: 5,
      top: 4,
      at: 2900,
    },
    {
      who: "waltz",
      line: "story.ch5.mirrors.oneGrayStripe",
      left: 38,
      right: 12,
      top: 20,
      at: 4900,
    },
  ],
};

/** The light swells, the hedge is only a hedge, and nobody looks at it. */
const hush: ComicPanel = {
  backdrop: "mirror-garden",
  width: 1,
  ms: 6400,
  camera: { from: HEDGE, to: { x: -2, y: -1, zoom: 1.1 }, ms: 6000 },
  actors: [
    { ...WALTZ, turns: [{ at: 500, facing: "right" }] },
    // To the Atrium, away from the hedge.
    { ...MADAME_SUNNY, turns: [{ at: 900, facing: "right" }], tilt: 5 },
    YOU,
  ],
  cues: [{ at: 0, cue: "shimmer" }],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.mirrors.hush",
      left: 52,
      right: 3,
      top: 3,
      at: 900,
    },
    {
      who: "waltz",
      line: "story.ch5.mirrors.youSaid",
      left: 4,
      right: 47,
      top: 12,
      at: 2700,
    },
    {
      who: "madameSunny",
      line: "story.ch5.mirrors.nobodyAsked",
      left: 56,
      right: 6,
      top: 24,
      at: 4800,
    },
  ],
};

/**
 * Close on her first, small under the tall hedge: she takes a while to say
 * it. Then who she says it to, as the camera draws back.
 */
const beingKind: ComicPanel = {
  backdrop: "mirror-garden",
  width: 1,
  ms: 7600,
  camera: {
    // (She stays where her words point as it draws back.)
    from: { x: 11, y: -9, zoom: 1.42 },
    to: { x: 2, y: -3, zoom: 1.08 },
    at: 600,
    ms: 6600,
  },
  actors: [
    {
      ...MADAME_SUNNY,
      tilt: 5,
      facing: "down",
      glasses: { pair: "lilac", slipped: 0.35 },
      spot: { x: 37, bottom: 10, height: 27 },
    },
    { ...WALTZ, spot: { x: 69, bottom: 10, height: 26 } },
    { ...YOU, tag: false, spot: { x: 84, bottom: 10, height: 37 } },
  ],
  cues: [{ at: 6600, cue: "sigh", volume: 0.7 }],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.mirrors.thatNight",
      left: 12,
      right: 12,
      top: 3,
      at: 1000,
    },
    {
      who: "madameSunny",
      line: "story.ch5.mirrors.beingKind",
      left: 14,
      right: 14,
      top: 19,
      at: 4400,
    },
  ],
};

/** Everyone in town, it seems, with their backs to you. */
const streetIsFull: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 2, y: -2, zoom: 1.07 },
    at: 1800,
    ms: 3000,
  },
  actors: [
    {
      who: "honey",
      pose: "idle",
      facing: "up",
      spot: { x: 47.5, bottom: 9.5, height: 26 },
    },
    {
      who: "pearl",
      pose: "idle",
      facing: "up",
      spot: { x: 70, bottom: 9.5, height: 25 },
    },
    {
      who: "basil",
      pose: "idle",
      facing: "up",
      beats: [{ at: 1500, pose: "jump" }],
      spot: { x: 58.5, bottom: 9.5, height: 27 },
    },
    {
      who: "trinket",
      pose: "idle",
      facing: "up",
      spot: { x: 81, bottom: 9.5, height: 28 },
    },
    {
      who: "posy",
      pose: "idle",
      facing: "up",
      beats: [{ at: 2600, pose: "jump" }],
      spot: { x: 69, bottom: 5.3, height: 30 },
    },
    {
      who: "sunbara",
      pose: "idle",
      facing: "right",
      mood: "happy",
      walkIn: { from: -16, ms: 1200 },
      spot: { x: 9, bottom: 14, height: 34 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      tag: true,
      glasses: { pair: "coral" },
      walkIn: { from: -16, ms: 1200 },
      spot: { x: 22, bottom: 14, height: 37 },
    },
    // (In front of you, so what it says stands over it, not over you.)
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      glasses: { pair: "gold" },
      walkIn: { from: -16, ms: 1200 },
      spot: { x: 35, bottom: 14, height: 35 },
    },
  ],
  cues: [{ at: 1400, cue: "crowdGasp", volume: 0.5 }],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.mirrors.walkThrough",
      left: 3,
      // (Narrow, so Lumoth's stands over Lumoth.)
      right: 77,
      top: 2,
      at: 1300,
    },
    {
      who: "lumoth",
      line: "story.ch5.mirrors.photoBooth",
      left: 20,
      right: 50,
      top: 18,
      at: 3100,
    },
  ],
};

export const CHAPTER_5_MIRRORS: Comic = {
  id: "ch5.mirrors",
  place: { after: "c5-t3" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.mirrors.title",
  pages: [
    { id: "rainbow", panels: [rainbow] },
    { id: "hush", panels: [hush] },
    { id: "being-kind", panels: [beingKind] },
    { id: "street-is-full", panels: [streetIsFull] },
  ],
};
