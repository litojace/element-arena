/**
 * Chapter 5, before the Keeper: through the Sun Atrium's doors, and into the
 * light (page plan: docs/story/read-through/chapter-5-english.md,
 * `ch5.atrium`). Nobody can see a thing in there, and Prismell means it so:
 * nothing here says why.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

const GLEAM: ComicActor = {
  who: "sirGleam",
  pose: "idle",
  facing: "left",
  spot: { x: 28, bottom: 7, height: 35 },
};

/** The four of you, as Sir Gleam sees four of you. */
const atTheDoors = (up: number, x: readonly number[]): ComicActor[] => [
  {
    who: "halcyra",
    pose: "idle",
    facing: "left",
    spot: { x: x[0], bottom: up, height: 38 },
  },
  {
    who: "sunbara",
    pose: "idle",
    facing: "left",
    mood: "happy",
    spot: { x: x[1], bottom: up, height: 34 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "left",
    tag: true,
    glasses: { pair: "coral" },
    spot: { x: x[2], bottom: up, height: 37 },
  },
  {
    who: "lumoth",
    pose: "idle",
    facing: "left",
    glasses: { pair: "gold" },
    spot: { x: x[3], bottom: up, height: 32 },
  },
];

/** It halts a potted palm, and is very proud of it. */
const sirGleam: ComicPanel = {
  backdrop: "atrium-doors",
  width: 1,
  ms: 7200,
  camera: {
    // It halts a palm; then the four of you, where it isn't looking.
    from: { x: 70, y: -62, zoom: 2.4 },
    to: { x: 0, y: -1, zoom: 1.03 },
    at: 1300,
    ms: 1200,
  },
  actors: [
    { ...GLEAM, beats: [{ at: 500, pose: "jump" }] },
    ...atTheDoors(14, [50, 63, 77, 91]),
  ],
  bubbles: [
    {
      who: "sirGleam",
      line: "story.ch5.atrium.halt",
      left: 4,
      right: 34,
      top: 4,
      at: 2300,
    },
    {
      who: "lumoth",
      line: "story.ch5.atrium.overHere",
      left: 68,
      right: 2,
      top: 26,
      at: 4900,
    },
  ],
};

/** It reports to a pillar, while the four of you go by behind its back. */
const itSoundedSad: ComicPanel = {
  backdrop: "atrium-doors",
  width: 1,
  ms: 7600,
  camera: {
    from: { x: 3, y: -4, zoom: 1.2 },
    to: { x: 0, y: -2, zoom: 1.08 },
    at: 600,
    ms: 5600,
  },
  actors: [
    ...atTheDoors(18.2, [52.5, 63.5, 74, 85]).map((a, i) => ({
      ...a,
      tag: false,
      begins: { x: 22 },
      legs: [
        { at: 900 + i * 260, ms: 4200, to: { x: 0 }, gait: "walk" as const },
      ],
      spot: { ...a.spot, height: a.spot.height * 0.86 },
    })),
    {
      ...GLEAM,
      spot: { x: 39, bottom: 7, height: 35 },
    },
  ],
  bubbles: [
    {
      who: "sirGleam",
      line: "story.ch5.atrium.noVisitors",
      left: 20,
      right: 30,
      top: 4,
      at: 900,
    },
    {
      who: "sirGleam",
      line: "story.ch5.atrium.neverSawYou",
      left: 20,
      right: 30,
      top: 18,
      at: 4300,
    },
  ],
};

const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "right",
  spot: { x: 24, bottom: 14, height: 42 },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  facing: "right",
  mood: "happy",
  spot: { x: 62, bottom: 14, height: 38 },
};
const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  facing: "right",
  spot: { x: 78, bottom: 14, height: 38 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  // (A dark skin's smoke is two gray smudges on all this white.)
  noEffects: true,
  facing: "right",
  tag: true,
  spot: { x: 43, bottom: 14, height: 40 },
};

/** Inside. No shadows, no edges: four outlines. */
const noShadows: ComicPanel = {
  backdrop: "sun-atrium-white",
  width: 1,
  ms: 6200,
  camera: {
    from: { x: 0, y: -4, zoom: 1.16 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 5400,
  },
  cues: [{ at: 0, cue: "shimmer", cutAfter: 4200 }],
  actors: [HALCYRA, YOU, LUMOTH, SUNBARA].map((a) => ({
    ...a,
    noShadow: "all light" as const,
  })),
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.atrium.cantSee",
      left: 6,
      right: 54,
      top: 9,
      at: 900,
    },
    {
      who: "lumoth",
      line: "story.ch5.atrium.bestDay",
      left: 44,
      right: 6,
      top: 12,
      at: 2900,
    },
  ],
};

/** Sunbara's present, by the light from then on. */
const YUZU = { picture: "toasted-yuzu" } as const;

/** Someone sits down by the light, as if it were anybody. The light dips. */
const veryWarm: ComicPanel = {
  backdrop: "sun-atrium-glare",
  width: 1,
  ms: 7400,
  camera: {
    from: { x: -4, y: -3, zoom: 1.12 },
    to: { x: -4, y: -3, zoom: 1.16 },
    ms: 6800,
  },
  props: [
    {
      picture: "light-shape",
      spot: { x: 70, bottom: 0, height: 96 },
      motion: { kind: "falter", at: 5300, low: 0.6 },
    },
    { ...YUZU, spot: { x: 46, bottom: 8, height: 15 } },
  ],
  cues: [
    { at: 200, cue: "shellHum", volume: 0.6 },
    { at: 5400, cue: "breathOut", volume: 0.8 },
  ],
  actors: [
    {
      ...SUNBARA,
      pose: "sit",
      mood: "happy",
      spot: { x: 31, bottom: 9, height: 40 },
    },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.atrium.veryWarm",
      left: 8,
      right: 40,
      top: 7,
      at: 900,
    },
    {
      who: "sunbara",
      line: "story.ch5.atrium.broughtAYuzu",
      left: 8,
      right: 40,
      top: 20,
      at: 3200,
    },
  ],
};

const PRISMELL: ComicActor = {
  who: "prismell",
  pose: "idle",
  facing: "left",
  mood: "normal",
  spot: { x: 73, bottom: 12, height: 62 },
};

/** SHIIIING. Over everyone, and it knows. */
const noPhotos: ComicPanel = {
  backdrop: "sun-atrium-glare",
  width: 1,
  ms: 6600,
  camera: {
    from: { x: 0, y: -3, zoom: 1.1 },
    to: { x: 0, y: 1, zoom: 1.02 },
    at: 200,
    ms: 1900,
  },
  // The shape of light, and out of it, Prismell.
  props: [
    {
      picture: "light-shape",
      spot: { x: 79, bottom: 0, height: 106 },
      motion: { kind: "fade", at: 300 },
    },
    { ...YUZU, spot: { x: 53, bottom: 12.5, height: 12 } },
  ],
  sounds: [
    {
      text: "SHIIIING",
      x: 30,
      bottom: 70,
      tilt: -6,
      size: "loud",
      at: 300,
      until: 2000,
    },
  ],
  cues: [
    { at: 100, cue: "glassRise" },
    { at: 500, cue: "crystalChime", volume: 0.7 },
  ],
  actors: [
    {
      ...PRISMELL,
      comes: { at: 300, ms: 900 },
      beats: [{ at: 700, pose: "victory" }],
      // (Off to the right: both its lines fit between it and YOU.)
      spot: { x: 79, bottom: 13.5, height: 58 },
    },
    { ...LUMOTH, facing: "right", spot: { x: 5.5, bottom: 13.5, height: 31 } },
    { ...HALCYRA, spot: { x: 14.8, bottom: 13.5, height: 34 } },
    {
      ...SUNBARA,
      pose: "sit",
      facing: "right",
      spot: { x: 42, bottom: 13.5, height: 28 },
    },
    {
      ...YOU,
      spot: { x: 26, bottom: 13.5, height: 34 },
    },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.atrium.noPhotos",
      // (Past you: it is Prismell's.)
      left: 54,
      right: 18,
      top: 4,
      at: 2300,
    },
    {
      who: "prismell",
      line: "story.ch5.atrium.inMyLight",
      left: 48,
      right: 34,
      top: 30,
      at: 4100,
    },
  ],
};

/** Still sitting. Nobody has asked before, so it takes Prismell a moment. */
const turnItDown: ComicPanel = {
  backdrop: "sun-atrium-glare",
  width: 1,
  ms: 7600,
  camera: {
    from: { x: 0, y: -2, zoom: 1.04 },
    to: { x: 0, y: -4, zoom: 1.08 },
    at: 3000,
    ms: 2600,
  },
  props: [{ ...YUZU, spot: { x: 44, bottom: 9, height: 14 } }],
  cues: [{ at: 4300, cue: "glassTink", volume: 0.7 }],
  actors: [
    {
      ...SUNBARA,
      pose: "sit",
      mood: "normal",
      // Looking up at it.
      headLean: -21,
      spot: { x: 28, bottom: 10, height: 36 },
    },
    {
      ...PRISMELL,
      spot: { x: 73, bottom: 10, height: 54 },
      moods: [{ at: 4300, mood: "focus" }],
    },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.atrium.aLittle",
      left: 5,
      right: 45,
      top: 6,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.atrium.letYouSee",
      left: 54,
      right: 4,
      top: 6,
      at: 4600,
    },
  ],
};

/** One step closer, and quiet for once. */
const seeWhat: ComicPanel = {
  backdrop: "sun-atrium-glare",
  width: 1,
  ms: 8200,
  camera: {
    from: { x: 0, y: -3, zoom: 1.08 },
    to: { x: 0, y: -6, zoom: 1.14 },
    at: 400,
    ms: 6800,
  },
  cues: [{ at: 3400, cue: "shellScrape", volume: 0.5 }],
  actors: [
    {
      ...HALCYRA,
      begins: { x: -13 },
      legs: [{ at: 200, ms: 1100, to: { x: 0 }, gait: "walk" }],
      spot: { x: 28, bottom: 9, height: 40 },
    },
    {
      ...PRISMELL,
      mood: "focus",
      moods: [
        { at: 2500, mood: "hurt" },
        { at: 5200, mood: "normal" },
      ],
      spot: { x: 70, bottom: 9, height: 47 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.atrium.seeWhat",
      left: 12,
      right: 54,
      top: 4,
      at: 1500,
    },
    {
      who: "prismell",
      line: "story.ch5.atrium.showGoesOn",
      left: 46,
      right: 7,
      top: 4,
      at: 3900,
    },
  ],
};

/** From behind the four of you, looking up at it. */
const focus: ComicPanel = {
  backdrop: "sun-atrium-glare",
  width: 1,
  ms: 8600,
  camera: {
    from: { x: 0, y: -4, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 3200,
  },
  cues: [{ at: 0, cue: "shimmer", cutAfter: 2600, volume: 0.7 }],
  actors: [
    {
      ...PRISMELL,
      facing: "down",
      // (As big as side on: that page's camera is closer.)
      spot: { x: 50, bottom: 18.5, height: 52 },
    },
    {
      ...HALCYRA,
      facing: "up",
      spot: { x: 18, bottom: 13.5, height: 38 },
    },
    {
      ...SUNBARA,
      facing: "up",
      spot: { x: 33.5, bottom: 13.5, height: 33 },
    },
    {
      ...YOU,
      facing: "up",
      spot: { x: 68, bottom: 13.5, height: 34 },
    },
    {
      ...LUMOTH,
      facing: "up",
      spot: { x: 84, bottom: 13.5, height: 36 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.atrium.soWeTussle",
      left: 3,
      right: 60,
      top: 3,
      at: 700,
    },
    {
      who: "halcyra",
      line: "story.ch5.atrium.focus",
      left: 3,
      right: 60,
      top: 26,
      at: 3900,
    },
    {
      who: "lumoth",
      line: "story.ch5.atrium.imFocusing",
      left: 62,
      right: 3,
      top: 24,
      at: 5600,
    },
  ],
};

export const CHAPTER_5_ATRIUM: Comic = {
  id: "ch5.atrium",
  place: { before: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.atrium.title",
  pages: [
    { id: "sir-gleam", panels: [sirGleam] },
    { id: "it-sounded-sad", panels: [itSoundedSad] },
    { id: "no-shadows", panels: [noShadows] },
    { id: "very-warm", panels: [veryWarm] },
    { id: "no-photos", panels: [noPhotos] },
    { id: "turn-it-down", panels: [turnItDown] },
    { id: "see-what", panels: [seeWhat] },
    { id: "focus", panels: [focus] },
  ],
};
