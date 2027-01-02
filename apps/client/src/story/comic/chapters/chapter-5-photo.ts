/**
 * Chapter 5, before its fourth stage (T4): the page plan's `ch5.photo`
 * (docs/story/read-through/chapter-5-english.md). The photo spot has one
 * photo left. Gilt wants an autograph from whoever woke Snoozaku, until
 * Halcyra lands in the frame like a statue being unveiled; then everyone
 * wants to be in the picture, an Echo too.
 */
import type { Comic, ComicActor, ComicPanel, ComicProp } from "../comic-types";
import { CAMERA, FLASH_GLOW } from "../scenery/photo-shoot-places";

const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  facing: "right",
  mood: "happy",
  spot: { x: 9, bottom: 14, height: 34 },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  facing: "right",
  glasses: { pair: "gold" },
  spot: { x: 23, bottom: 14, height: 35 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 35, bottom: 14, height: 38 },
};
const GILT: ComicActor = {
  who: "gilt",
  pose: "idle",
  glasses: { pair: "mint" },
  spot: { x: 55, bottom: 6, height: 34 },
};
/** In its mouth, the nib out in front. */
const PEN: ComicActor["has"] = {
  picture: "photo-pen",
  x: 39,
  up: 24,
  width: 32,
  tilt: -14,
  points: true,
};
/** The stand's top, where feet go (the modeled one shows a thin strip). */
const ON_STAND = 20.05;
/** On the steps, in the middle of the gilt frame. */
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  on: "the stand",
  spot: { x: 57.3, bottom: ON_STAND, height: 35 },
};

const autograph: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 4400,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 1, y: -2, zoom: 1.1 },
    ms: 4000,
  },
  actors: [
    SUNBARA,
    LUMOTH,
    YOU,
    {
      ...GILT,
      facing: "left",
      has: PEN,
      walkIn: { from: 40, ms: 1100 },
      beats: [{ at: 1500, pose: "jump" }],
    },
  ],
  bubbles: [
    {
      who: "gilt",
      line: "story.ch5.photo.autograph",
      left: 46,
      right: 20,
      top: 2,
      at: 1500,
    },
  ],
};

const taDaa: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 7400,
  // Low on the empty frame, then out to the crowd.
  camera: {
    from: { x: -7, y: -8, zoom: 1.26 },
    to: { x: 0, y: 1.4, zoom: 1.05 },
    at: 900,
    ms: 1500,
  },
  shake: { at: 620, strength: "light" },
  // Halcyra lands, and the stand gasps.
  cues: [
    { at: 620, cue: "touchDown" },
    { at: 700, cue: "crowdGasp" },
  ],
  actors: [
    {
      ...HALCYRA,
      pose: "victory",
      spot: { x: 57.3, bottom: ON_STAND, height: 32 },
      fall: { at: 300, ms: 320 },
    },
    { ...LUMOTH, spot: { x: 14, bottom: 14, height: 35 } },
    { ...YOU, spot: { x: 29, bottom: 14, height: 38 } },
    // It has turned its back on you, pen and all.
    {
      ...GILT,
      facing: "right",
      has: PEN,
      beats: [
        { at: 760, pose: "jump" },
        { at: 2300, pose: "jump" },
      ],
      spot: { x: 44, bottom: 6, height: 34 },
    },
  ],
  sounds: [
    {
      text: "TA-DAA",
      x: 81,
      bottom: 60,
      tilt: -8,
      size: "loud",
      at: 640,
      until: 2100,
    },
  ],
  bubbles: [
    {
      who: "gilt",
      line: "story.ch5.photo.theHalcyra",
      left: 8,
      right: 52,
      top: 22,
      at: 1500,
    },
    {
      who: "halcyra",
      line: "story.ch5.photo.sorryImLate",
      left: 43,
      right: 1,
      top: 2,
      at: 3500,
    },
    {
      who: "halcyra",
      line: "quips.halcyra.reach",
      left: 43,
      right: 1,
      top: 19,
      at: 5400,
    },
  ],
};

/** The camera, looking at the frame, and its bulb, warm. */
const CAMERA_HEIGHT = 47;
const CAMERA_AT: ComicProp = {
  picture: "photo-camera",
  spot: { x: 23, bottom: 6, height: CAMERA_HEIGHT },
};
const BULB: ComicProp = {
  picture: "photo-flash",
  spot: {
    x: 24.3,
    bottom:
      6 + CAMERA_HEIGHT * (1 - (CAMERA.bulb.y + FLASH_GLOW.h / 2) / CAMERA.h),
    height: (CAMERA_HEIGHT * FLASH_GLOW.h) / CAMERA.h,
  },
  motion: { kind: "brighten", at: 600 },
};

const onePhoto: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: 4, y: -2, zoom: 1.12 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 1400,
    ms: 2600,
  },
  props: [CAMERA_AT, BULB],
  actors: [
    HALCYRA,
    { ...GILT, facing: "right", spot: { x: 9.5, bottom: 7, height: 34 } },
    // Its eyes on the bulb.
    {
      ...LUMOTH,
      facing: "left",
      mood: "happy",
      spot: { x: 39, bottom: 7, height: 41 },
    },
    { ...YOU, facing: "left", spot: { x: 85, bottom: 14, height: 38 } },
  ],
  bubbles: [
    {
      who: "gilt",
      line: "story.ch5.photo.oneLeft",
      left: 4,
      right: 60,
      top: 22,
      at: 700,
    },
    {
      who: "halcyra",
      line: "story.ch5.photo.thatWouldBeMe",
      left: 55,
      right: 6,
      top: 9,
      at: 3000,
    },
  ],
};

/** Nose to bulb: to Lumoth it is the only thing on the street. */
const theFlash: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 3800,
  camera: {
    from: { x: 26, y: -4, zoom: 1.62 },
    to: { x: 32, y: -6, zoom: 1.8 },
    ms: 3600,
  },
  props: [CAMERA_AT, { ...BULB, motion: undefined }],
  actors: [
    {
      ...LUMOTH,
      facing: "left",
      mood: "happy",
      beats: [{ at: 600, pose: "jump" }],
      spot: { x: 37, bottom: 7, height: 41 },
    },
  ],
  cues: [{ at: 500, cue: "flutter" }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.photo.theFlash",
      left: 36,
      right: 4,
      top: 4,
      at: 900,
    },
  ],
};

/** An Echo has wandered into the frame. The real one waves from the side. */
const lastOneStanding: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 7000,
  camera: {
    from: { x: -8, y: -8, zoom: 1.24 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 1300,
    ms: 1800,
  },
  actors: [
    {
      ...SUNBARA,
      beats: [{ at: 2200, pose: "wave" }],
      spot: { x: 16, bottom: 6, height: 41 },
    },
    {
      who: "sunbara",
      echo: true,
      pose: "idle",
      facing: "right",
      walkIn: { from: -12, ms: 1550 },
      on: "the stand",
      spot: { x: 50.5, bottom: ON_STAND, height: 32 },
    },
    {
      ...HALCYRA,
      moods: [{ at: 4400, mood: "focus" }],
      turns: [
        { at: 1200, facing: "left" },
        { at: 4400, facing: "down" },
      ],
      spot: { x: 63.5, bottom: ON_STAND, height: 35 },
    },
    {
      ...LUMOTH,
      facing: "right",
      mood: "happy",
      spot: { x: 38, bottom: 6, height: 41 },
    },
    { ...YOU, facing: "left", spot: { x: 85, bottom: 14, height: 38 } },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.photo.notMe",
      left: 3,
      right: 54,
      top: 4,
      at: 2200,
    },
    {
      who: "halcyra",
      line: "story.ch5.photo.lastOneStanding",
      left: 49,
      right: 3,
      top: 4,
      at: 4400,
    },
  ],
};

export const CHAPTER_5_PHOTO: Comic = {
  id: "ch5.photo",
  place: { before: "c5-t4" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.photo.title",
  pages: [
    { id: "autograph", panels: [autograph] },
    { id: "ta-daa", panels: [taDaa] },
    { id: "one-photo", panels: [onePhoto] },
    { id: "the-flash", panels: [theFlash] },
    { id: "last-one-standing", panels: [lastOneStanding] },
  ],
};
