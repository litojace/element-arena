/**
 * Chapter 5, after its sixth stage (T6): the page plan's `ch5.shade`
 * (docs/story/read-through/chapter-5-english.md). The one dim corner in
 * town: under an empty bench something small hums, until Halcyra comes down
 * on it. Then the gray stripe on the hedge and Prismell's daily polish turn
 * out to be one story, and Halcyra gets up.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";
import { CLOTH_IN_WING, CLOTH_ON_BEAK } from "./chapter-5-polish";

/** On the bench's seat. */
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "sit",
  on: "the bench",
  spot: { x: 50, bottom: 25, height: 35 },
};
/** From the front its toes are nearer us, so it sits a little farther back. */
const HALCYRA_FRONT: ComicActor = {
  ...HALCYRA,
  facing: "down",
  spot: { ...HALCYRA.spot, bottom: 26.8 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 30, bottom: 14, height: 42 },
};
/** It sat down the moment there was shade. */
const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "sit",
  mood: "happy",
  singed: true,
  spot: { x: 11, bottom: 14, height: 33 },
};
/** Among the sleepers, wide awake. */
const WALTZ: ComicActor = {
  who: "waltz",
  pose: "idle",
  spot: { x: 88, bottom: 14, height: 29 },
};

const bench: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 5400,
  // Low on the bench, then up to who sits on it.
  camera: {
    from: { x: 0, y: -12, zoom: 1.34 },
    to: { x: 0, y: 0, zoom: 1.03 },
    at: 1300,
    ms: 1100,
  },
  cues: [
    { at: 300, cue: "mm", semitones: 5, cutAfter: 700 },
    { at: 1500, cue: "drip" },
  ],
  actors: [
    WALTZ,
    SUNBARA,
    YOU,
    {
      ...HALCYRA_FRONT,
      // It stops being dizzy as it settles.
      fall: { at: 700, ms: 300 },
      moods: [
        { at: 0, mood: "dizzy" },
        { at: 2300, mood: "normal" },
      ],
    },
  ],
  sounds: [
    {
      text: "mm~",
      x: 47,
      bottom: 20,
      tilt: -5,
      size: "soft",
      at: 300,
      until: 720,
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.letsSayIWon",
      left: 24,
      right: 18,
      top: 4,
      at: 2600,
    },
  ],
};

/** Closer: the cloth goes up and down the beak. */
const polishedDaily: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 6200,
  camera: {
    from: { x: 0, y: 6, zoom: 1.28 },
    to: { x: -3, y: 7, zoom: 1.36 },
    ms: 6000,
  },
  cues: [
    { at: 300, cue: "polish" },
    { at: 1300, cue: "squeak", volume: 0.7 },
  ],
  actors: [
    // (All of it past the edge once we are close.)
    { ...SUNBARA, spot: { ...SUNBARA.spot, x: 7.5 } },
    { ...YOU, tag: false },
    { ...HALCYRA, facing: "right", has: CLOTH_ON_BEAK },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.polishedDaily",
      left: 14,
      right: 14,
      top: 2,
      at: 600,
    },
    {
      who: "halcyra",
      line: "story.ch5.shade.wholeShell",
      left: 16,
      right: 16,
      top: 20,
      at: 3300,
    },
  ],
};

/** To the east, where the white light is. */
const aSmudge: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 4600,
  camera: {
    from: { x: -6, y: 0, zoom: 1.16 },
    to: { x: -11, y: -1, zoom: 1.24 },
    ms: 4400,
  },
  actors: [
    { ...YOU, tag: false },
    {
      ...HALCYRA,
      facing: "right",
      has: CLOTH_IN_WING,
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.scaredOfASmudge",
      left: 14,
      right: 30,
      top: 5,
      at: 700,
    },
  ],
};

/** Over your shoulder: you have seen one. */
const youSawIt: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 2600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 1, y: -1, zoom: 1.07 },
    ms: 2400,
  },
  actors: [
    {
      ...HALCYRA_FRONT,
      has: { ...CLOTH_ON_BEAK, x: 12, up: -10, width: 21 },
    },
    {
      ...YOU,
      facing: "up",
      spot: { x: 27, bottom: 14, height: 50 },
    },
  ],
};

/** Out of the vines, in a hurry: it has forgotten there is a light. */
const aGrayOne: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 7000,
  camera: {
    from: { x: 4, y: -2, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 2700,
    ms: 1800,
  },
  cues: [
    { at: 250, cue: "flutter" },
    { at: 560, cue: "hop" },
  ],
  actors: [
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      fall: { at: 250, ms: 380 },
      beats: [{ at: 800, pose: "jump" }],
      spot: { x: 27, bottom: 14, height: 36 },
    },
    {
      ...HALCYRA,
      facing: "left",
      turns: [{ at: 3600, facing: "right" }],
      has: CLOTH_IN_WING,
    },
    {
      ...YOU,
      facing: "left",
      spot: { x: 76, bottom: 14, height: 42 },
    },
  ],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.shade.aGrayOne",
      left: 3,
      right: 51,
      top: 3,
      at: 1000,
    },
    {
      who: "halcyra",
      line: "story.ch5.shade.nobodyCanLook",
      left: 54,
      right: 2,
      top: 12,
      at: 4100,
    },
  ],
};

/** The cloth goes away, and it is on its feet, on its way east. */
const comeOn: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 6400,
  camera: {
    from: { x: 2, y: 0, zoom: 1.08 },
    to: { x: -3, y: 0, zoom: 1.08 },
    at: 3300,
    ms: 2200,
  },
  cues: [{ at: 1500, cue: "hop", volume: 0.7 }],
  actors: [
    {
      ...SUNBARA,
      facing: "right",
      holds: [{ at: 4300, pose: "idle" }],
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      spot: { x: 21, bottom: 14, height: 36 },
    },
    {
      who: "halcyra",
      pose: "sit",
      facing: "right",
      has: { ...CLOTH_IN_WING, until: 1200 },
      holds: [{ at: 1500, pose: "idle" }],
      begins: { x: -13, up: 11 },
      legs: [
        { at: 1500, ms: 420, to: { x: -7, up: 0 }, leap: 5 },
        { at: 3500, ms: 1100, to: { x: 0 }, gait: "walk" },
      ],
      // Head down: it is sorry, and has no softer look than its own brow.
      headLean: 18.5,
      spot: { x: 63, bottom: 14, height: 38 },
    },
    {
      ...YOU,
      facing: "right",
      spot: { x: 35, bottom: 14, height: 40 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.allAlone",
      // Once it is down from the bench, over where it walks to.
      left: 44,
      right: 2,
      top: 4,
      at: 1900,
    },
  ],
};

export const CHAPTER_5_SHADE: Comic = {
  id: "ch5.shade",
  place: { after: "c5-t6" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.shade.title",
  pages: [
    { id: "bench", panels: [bench] },
    { id: "polished-daily", panels: [polishedDaily] },
    { id: "a-smudge", panels: [aSmudge] },
    {
      id: "you-saw-it",
      panels: [youSawIt],
      replies: [
        { id: "gray-stripe", line: "story.ch5.shade.grayStripe" },
        { id: "what-kind", line: "story.ch5.shade.whatKind" },
      ],
    },
    { id: "a-gray-one", panels: [aGrayOne] },
    { id: "come-on", panels: [comeOn] },
  ],
};
