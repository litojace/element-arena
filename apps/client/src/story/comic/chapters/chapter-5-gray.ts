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
  camera: {
    from: { x: -19, y: -8, zoom: 1.38 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 2500,
    ms: 2300,
  },
  actors: [
    prismell,
    {
      who: "halcyra",
      pose: "idle",
      // Out of the close-up, which is Prismell's alone.
      begins: { x: -11 },
      legs: [{ at: 2900, ms: 900, to: { x: 0 }, gait: "walk" }],
      facing: "right",
      mood: "focus",
      spot: { x: 33.5, bottom: 25, height: 30 },
    },
    {
      who: "sunbara",
      pose: "sit",
      facing: "right",
      mood: "normal",
      spot: { x: 23, bottom: 18, height: 30 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      tag: true,
      spot: { x: 10.5, bottom: 18, height: 36 },
    },
    {
      // The first to step up and look.
      who: "lumoth",
      pose: "idle",
      facing: "right",
      begins: { x: -29 },
      legs: [{ at: 2250, ms: 1600, to: { x: 0 }, gait: "walk" }],
      mood: "normal",
      // Leaning back, eyes on the arch as it says so; then the smile.
      tilt: -9,
      moods: [{ at: 7500, mood: "happy" }],
      spot: { x: 50, bottom: 11, height: 34 },
    },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.gray.dontLook",
      left: 75,
      right: 1.5,
      top: 10,
      at: 900,
    },
    {
      who: "lumoth",
      line: "story.ch5.gray.prettiest",
      left: 33,
      right: 33,
      top: 31,
      at: 6300,
    },
  ],
};

export const CHAPTER_5_GRAY: Comic = {
  id: "ch5.gray",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [{ id: "dont-look", panels: [dontLook] }],
};
