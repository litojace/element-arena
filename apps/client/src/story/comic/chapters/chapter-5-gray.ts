/**
 * Chapter 5, right after the Keeper: inside the Sun Atrium (page plan:
 * docs/story/read-through/chapter-5-english.md, `ch5.gray`). Prismell's
 * light goes, and the first color its window throws is gray.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** At its window, on the right, its light gone out of it. */
const prismell: ComicActor = {
  who: "prismell",
  pose: "sit",
  facing: "left",
  light: 0,
  mood: "hurt",
  spot: { x: 81, bottom: 16, height: 40 },
};

/**
 * The quiet page: Prismell, small in its shell; then the whole hall, and
 * out of the white over it one stripe, gray. No joke and no lettering.
 */
const dontLook: ComicPanel = {
  backdrop: "sun-atrium-quiet",
  width: 1,
  ms: 8400,
  cues: [
    { at: 0, cue: "shimmer", cutAfter: 900 },
    { at: 700, cue: "breathOut" },
    { at: 3400, cue: "glassChime", volume: 0.5 },
  ],
  // Prismell on the left, and first to speak: the eye starts there.
  camera: {
    from: { x: 23, y: -10, zoom: 1.6 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 2500,
    ms: 2300,
  },
  actors: [
    { ...prismell, spot: { x: 19, bottom: 14, height: 41 } },
    {
      // The first to step up and look.
      who: "lumoth",
      pose: "idle",
      facing: "left",
      // (They all start out of the close-up, which is Prismell's alone.)
      begins: { x: 32 },
      legs: [{ at: 2250, ms: 1600, to: { x: 0 }, gait: "walk" }],
      mood: "normal",
      // Leaning back, eyes on the arch as it says so; then the smile.
      headLean: 24,
      moods: [{ at: 7500, mood: "happy" }],
      spot: { x: 44, bottom: 14, height: 33 },
    },
    {
      who: "sunbara",
      pose: "idle",
      facing: "left",
      mood: "normal",
      begins: { x: 16 },
      legs: [{ at: 2200, ms: 2100, to: { x: 0 }, gait: "walk" }],
      spot: { x: 59, bottom: 14, height: 33 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      spot: { x: 74, bottom: 14, height: 37 },
    },
    {
      who: "halcyra",
      pose: "idle",
      facing: "left",
      spot: { x: 90, bottom: 14, height: 38 },
    },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.dontLook",
      left: 4,
      right: 70,
      top: 7,
      at: 900,
    },
    {
      who: "lumoth",
      line: "story.ch5.gray.prettiest",
      left: 34,
      right: 30,
      top: 21,
      at: 6300,
    },
  ],
};

const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "sit",
  facing: "right",
  spot: { x: 31, bottom: 10, height: 36 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  spot: { x: 77, bottom: 14, height: 38 },
};
/** Where YOU stand while Prismell tells it all, and later is so sure. */
const LISTENING: ComicActor = {
  ...YOU,
  spot: { x: 72, bottom: 14, height: 38 },
};
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  facing: "left",
  spot: { x: 58, bottom: 14, height: 33 },
};
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 91, bottom: 14, height: 38 },
};

/** In its shell up to the eyes, and talking at last. */
const ifAnyoneSaw: ComicPanel = {
  backdrop: "sun-atrium-gray",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 7, y: -5, zoom: 1.16 },
    to: { x: 12, y: -9, zoom: 1.26 },
    ms: 7000,
  },
  actors: [{ ...prismell, spot: { x: 28, bottom: 14, height: 36 } }, LISTENING],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.ifAnyoneSaw",
      left: 4,
      right: 24,
      top: 5,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.gray.everAgain",
      left: 4,
      // Over its head, not its shell, however wide the line.
      right: 58,
      top: 18,
      at: 3900,
    },
  ],
};

/** It looks up at the great window it shone through. */
const turnedItUp: ComicPanel = {
  backdrop: "sun-atrium-gray",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 9, y: -8, zoom: 1.26 },
    to: { x: 0, y: 0, zoom: 1.04 },
    at: 700,
    ms: 5200,
  },
  actors: [
    {
      ...prismell,
      facing: "right",
      mood: "focus",
      tilt: -7,
      spot: { x: 26, bottom: 14, height: 38 },
    },
    LISTENING,
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.turnedItUp",
      left: 3,
      right: 34,
      top: 5,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.gray.oneNeverDid",
      left: 3,
      right: 34,
      top: 18,
      at: 4000,
    },
  ],
};

/** It has turned its back. Someone leans on the shell all the same. */
const favoriteRock: ComicPanel = {
  backdrop: "sun-atrium-gray",
  width: 1,
  ms: 8200,
  camera: {
    from: { x: 0, y: -2, zoom: 1.04 },
    to: { x: 0, y: -4, zoom: 1.1 },
    ms: 7600,
  },
  actors: [
    {
      ...prismell,
      facing: "right",
      moods: [{ at: 3300, mood: "focus" }],
      spot: { x: 61, bottom: 10, height: 41 },
    },
    {
      ...SUNBARA,
      mood: "happy",
      // Against the shell.
      headLean: 24,
      spot: { x: 45.5, bottom: 10, height: 34 },
    },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.gray.favoriteRock",
      left: 3,
      right: 44,
      top: 4,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.gray.yourRock",
      left: 60,
      right: 3,
      top: 9,
      at: 3500,
    },
    {
      who: "sunbara",
      line: "story.ch5.gray.veryGoodRock",
      left: 14,
      right: 48,
      top: 33,
      at: 5600,
    },
  ],
};

/** Prismell to the left now, looking from one of them to the next. */
const lookingBack: ComicActor = {
  ...prismell,
  facing: "right",
  spot: { x: 24, bottom: 14, height: 41 },
};

const stillHere: ComicPanel = {
  backdrop: "sun-atrium-gray",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 4, y: -4, zoom: 1.12 },
    to: { x: 0, y: -1, zoom: 1.03 },
    ms: 5000,
  },
  actors: [
    lookingBack,
    { ...SUNBARA, facing: "left", spot: { x: 44, bottom: 14, height: 30 } },
    LUMOTH,
    { ...YOU, spot: { ...YOU.spot, x: 75 } },
    HALCYRA,
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.youAllSawIt",
      left: 5,
      right: 50,
      top: 8,
      at: 1100,
    },
    {
      who: "lumoth",
      line: "story.ch5.gray.yes",
      left: 50,
      right: 20,
      top: 16,
      at: 3300,
    },
  ],
};

/** It comes out a little, and its colors come back round the gray one. */
const noRefunds: ComicPanel = {
  backdrop: "sun-atrium-bloom",
  width: 1,
  ms: 7600,
  cues: [{ at: 2600, cue: "glassChime", volume: 0.7 }],
  camera: {
    from: { x: 0, y: -1, zoom: 1.03 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 6000,
  },
  actors: [
    {
      ...lookingBack,
      holds: [{ at: 1700, pose: "idle" }],
      moods: [{ at: 1700, mood: "normal" }],
    },
    {
      ...SUNBARA,
      facing: "left",
      moods: [{ at: 4800, mood: "happy" }],
      spot: { x: 44, bottom: 14, height: 30 },
    },
    { ...LUMOTH, moods: [{ at: 3200, mood: "happy" }] },
    { ...YOU, spot: { ...YOU.spot, x: 75 } },
    HALCYRA,
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.stillHere",
      left: 5,
      right: 50,
      top: 8,
      at: 900,
    },
    {
      who: "sunbara",
      line: "story.ch5.gray.noRefunds",
      left: 40,
      right: 24,
      top: 20,
      at: 5000,
    },
  ],
};

/** Serious for the first time, and it is you it tells. */
const somethingSang: ComicPanel = {
  backdrop: "sun-atrium-rainbow",
  width: 1,
  ms: 8600,
  camera: {
    from: { x: 0, y: -2, zoom: 1.04 },
    to: { x: 3, y: -5, zoom: 1.12 },
    ms: 7600,
  },
  actors: [
    {
      ...prismell,
      pose: "idle",
      facing: "right",
      mood: "focus",
      spot: { x: 30, bottom: 14, height: 35 },
    },
    LISTENING,
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.somethingSang",
      left: 5,
      right: 35,
      top: 5,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.gray.colorsWent",
      left: 5,
      right: 35,
      top: 18,
      at: 4100,
    },
  ],
};

/** So sure of it. Nobody answers yet. */
const upToNoGood: ComicPanel = {
  backdrop: "sun-atrium-rainbow",
  width: 1,
  ms: 5400,
  camera: {
    from: { x: 6, y: -7, zoom: 1.2 },
    to: { x: 9, y: -9, zoom: 1.32 },
    ms: 5000,
  },
  actors: [
    {
      ...prismell,
      pose: "idle",
      facing: "right",
      mood: "focus",
      spot: { x: 42, bottom: 12, height: 45 },
    },
    { ...LISTENING, tag: false, spot: { x: 73, bottom: 12, height: 41 } },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.upToNoGood",
      left: 14,
      right: 20,
      top: 7,
      at: 900,
    },
  ],
};

/** From behind the shell, eyes nearly shut. It takes Prismell a beat. */
const youHidToo: ComicPanel = {
  backdrop: "sun-atrium-rainbow",
  width: 1,
  ms: 8200,
  camera: {
    from: { x: 0, y: -2, zoom: 1.06 },
    to: { x: 0, y: -4, zoom: 1.1 },
    ms: 7600,
  },
  actors: [
    {
      ...SUNBARA,
      mood: "happy",
      spot: { x: 22, bottom: 10, height: 36 },
    },
    {
      ...prismell,
      pose: "idle",
      facing: "right",
      mood: "focus",
      turns: [{ at: 3900, facing: "left" }],
      moods: [
        { at: 3900, mood: "hurt" },
        { at: 6300, mood: "normal" },
      ],
      spot: { x: 66, bottom: 10, height: 43 },
    },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.gray.youHidToo",
      left: 4,
      right: 48,
      top: 6,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.gray.thatsDifferent",
      left: 54,
      right: 4,
      top: 10,
      at: 5600,
    },
  ],
};

/** The two of you under it: six colors, and one that never came back. */
const findIt: ComicPanel = {
  backdrop: "sun-atrium-rainbow",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 3, y: -5, zoom: 1.16 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 500,
    ms: 6000,
  },
  actors: [
    {
      ...HALCYRA,
      facing: "right",
      spot: { x: 36, bottom: 14, height: 40 },
    },
    { ...YOU, spot: { x: 66, bottom: 14, height: 39 } },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.gray.thatsIt",
      left: 6,
      right: 40,
      top: 5,
      at: 900,
    },
    {
      who: "halcyra",
      line: "story.ch5.gray.findIt",
      left: 6,
      right: 40,
      top: 18,
      at: 4000,
    },
  ],
};

export const CHAPTER_5_GRAY: Comic = {
  id: "ch5.gray",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.gray.title",
  pages: [
    { id: "dont-look", panels: [dontLook] },
    { id: "if-anyone-saw", panels: [ifAnyoneSaw] },
    { id: "turned-it-up", panels: [turnedItUp] },
    { id: "favorite-rock", panels: [favoriteRock] },
    { id: "still-here", panels: [stillHere] },
    { id: "no-refunds", panels: [noRefunds] },
    { id: "something-sang", panels: [somethingSang] },
    { id: "up-to-no-good", panels: [upToNoGood] },
    { id: "you-hid-too", panels: [youHidToo] },
    { id: "find-it", panels: [findIt] },
  ],
};
