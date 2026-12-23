/**
 * Chapter 5, after its second stage (T2): the page plan's `ch5.pond`
 * (docs/story/read-through/chapter-5-english.md). From above, Sunbara lies
 * on its back in a lily pond in the full Glare: the only creature in town
 * without sunglasses. Then on, to the wall of light at the garden's gate.
 */
import type { Comic, ComicActor, ComicPanel, ComicProp } from "../comic-types";
import { GARDEN_BOXES } from "../scenery/mirror-garden-places";
import { FRAME } from "../scenery/vale-frame";

/** A height in the frame, in percent of the panel. */
const tall = (h: number) => (h / FRAME.h) * 100;

/** On its back, its head to the left, eyes shut, going up and down. */
const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  mood: "happy",
  tilt: -82,
  afloat: true,
  noShadow: "in the water",
  spot: { x: 50, bottom: 19, height: 27 },
};
/** Its shade and rings, and the water over its edge (GARDEN_BOXES, of 900 high). */
const WATER: ComicProp[] = [
  {
    picture: "mirror-garden-float-rings",
    spot: { x: 50, bottom: 8.3, height: 44.4 },
  },
  {
    picture: "mirror-garden-float-lap",
    front: true,
    spot: { x: 50, bottom: 13.8, height: 8.9 },
  },
];

/** On the bank behind, looking down at it. */
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  glasses: { pair: "gold" },
  spot: { x: 17, bottom: 60, height: 27 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 83, bottom: 60, height: 29 },
};

const pond: ComicPanel = {
  backdrop: "mirror-garden-pond",
  width: 1,
  ms: 3400,
  camera: {
    from: { x: 0, y: -2, zoom: 1.14 },
    to: { x: 0, y: -1, zoom: 1.06 },
    ms: 3400,
  },
  actors: [LUMOTH, YOU, SUNBARA],
  props: WATER,
};

/** Two Echoes have just popped: their rings fade on the water. */
const ring = (x: number, bottom: number, at: number): ComicProp => ({
  picture: "mirror-garden-echo-ring",
  spot: { x, bottom, height: 9 },
  motion: { kind: "fade", at },
});

const friend: ComicPanel = {
  ...pond,
  ms: 4600,
  props: [...WATER, ring(25, 30, 300), ring(75, 24, 900)],
  cues: [{ at: 1000, cue: "frog", volume: 0.6 }],
  bubbles: [
    {
      who: "sunbara",
      line: "quips.sunbara.friend",
      left: 28,
      right: 28,
      top: 4,
      at: 800,
    },
    {
      who: "sunbara",
      line: "story.ch5.pond.almostGotUp",
      left: 28,
      right: 28,
      top: 22,
      at: 2800,
    },
  ],
};

const lonely: ComicPanel = {
  ...pond,
  ms: 5600,
  camera: {
    from: { x: 0, y: -1, zoom: 1.06 },
    to: { x: 0, y: 0, zoom: 1.01 },
    ms: 5200,
  },
  props: [
    ...WATER,
    {
      picture: "mirror-garden-hover-shade",
      spot: { x: 23, bottom: 13, height: tall(GARDEN_BOXES.hoverShade.h) },
    },
  ],
  actors: [
    // Out over the water to see.
    {
      ...LUMOTH,
      facing: "right",
      afloat: true,
      noShadow: "painted",
      on: "the air",
      spot: { x: 23, bottom: 30, height: 29 },
    },
    YOU,
    SUNBARA,
  ],
  cues: [{ at: 4600, cue: "sigh" }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.pond.whereAreYours",
      left: 5,
      right: 61,
      top: 2,
      at: 400,
    },
    {
      who: "sunbara",
      line: "story.ch5.pond.hiding",
      left: 44,
      right: 24,
      top: 8,
      at: 2000,
    },
    {
      who: "sunbara",
      line: "story.ch5.pond.lonely",
      left: 44,
      right: 24,
      top: 21,
      at: 3500,
    },
  ],
};

/** It has stood up. It drips. The yuzu is still on its head. */
const thePlan: ComicPanel = {
  backdrop: "mirror-garden-bank",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: -4, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.04 },
    ms: 5200,
  },
  actors: [
    {
      who: "sunbara",
      pose: "idle",
      facing: "right",
      mood: "happy",
      rise: { at: 200, ms: 900 },
      spot: { x: 37, bottom: 13.2, height: 38 },
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "left",
      glasses: { pair: "gold" },
      spot: { x: 69, bottom: 13.2, height: 37 },
    },
    { ...YOU, facing: "left", spot: { x: 88, bottom: 13.2, height: 42 } },
  ],
  props: [
    // The puddle it stands in.
    {
      picture: "mirror-garden-echo-ring",
      spot: { x: 37, bottom: 4, height: 9 },
    },
  ],
  cues: [
    { at: 200, cue: "trickle", volume: 0.7 },
    { at: 1300, cue: "drip" },
    { at: 3000, cue: "drip", volume: 0.6 },
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.pond.sitNextToIt",
      left: 3,
      right: 38,
      top: 1,
      at: 1100,
    },
    {
      who: "lumoth",
      line: "story.ch5.pond.wholePlan",
      left: 64,
      right: 3,
      top: 9,
      at: 2700,
    },
    {
      who: "sunbara",
      line: "story.ch5.pond.goodPlan",
      left: 3,
      right: 42,
      top: 25,
      at: 4000,
    },
  ],
};

/** Before the garden's gate, everyone turned to what stands behind it. */
const wallOfLight: ComicPanel = {
  backdrop: "mirror-garden-gate",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: -7, y: -7, zoom: 1.18 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 400,
    ms: 2200,
  },
  actors: [
    {
      who: "sunbara",
      pose: "sit",
      facing: "right",
      mood: "happy",
      spot: { x: 11, bottom: 14, height: 31 },
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      turns: [{ at: 2900, facing: "down" }],
      moods: [{ at: 2900, mood: "hurt" }],
      glasses: { pair: "gold" },
      spot: { x: 30, bottom: 14, height: 35 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 47, bottom: 14, height: 37 },
    },
  ],
  cues: [{ at: 300, cue: "shimmer" }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.pond.bendIt",
      left: 3,
      right: 12,
      top: 2,
      at: 700,
    },
    {
      who: "lumoth",
      line: "story.ch5.pond.oneProblem",
      left: 3,
      right: 12,
      top: 16,
      at: 2900,
    },
  ],
};

/** Over your shoulder: it has seen itself in one already. */
const canYou: ComicPanel = {
  backdrop: "mirror-garden-soft",
  width: 1,
  ms: 1800,
  camera: {
    from: { x: -3, y: 0, zoom: 1.08 },
    to: { x: -3, y: 0, zoom: 1.08 },
    ms: 1,
  },
  actors: [
    {
      who: "lumoth",
      pose: "idle",
      facing: "down",
      glasses: { pair: "gold", slipped: 0.5 },
      spot: { x: 46, bottom: 14, height: 40 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "up",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 24, bottom: 14, height: 52 },
    },
  ],
};
const oohAMirror: ComicPanel = {
  ...canYou,
  ms: 3000,
  actors: canYou.actors.map((a) =>
    a.who === "lumoth"
      ? {
          ...a,
          turns: [{ at: 500, facing: "right" }],
          begins: { x: -7 },
          legs: [{ at: 700, ms: 1000, to: { x: 0 }, gait: "walk" }],
          spot: { ...a.spot, x: a.spot.x + 7 },
          mood: "happy",
        }
      : a,
  ),
  cues: [{ at: 500, cue: "glassTink", volume: 0.7 }],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.pond.oohAMirror",
      left: 30,
      right: 20,
      top: 8,
      at: 1500,
    },
  ],
};

export const CHAPTER_5_POND: Comic = {
  id: "ch5.pond",
  place: { after: "c5-t2" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    { id: "friend", panels: [friend] },
    { id: "lonely", panels: [lonely] },
    { id: "the-plan", panels: [thePlan] },
    { id: "wall-of-light", panels: [wallOfLight] },
    {
      id: "your-question",
      panels: [canYou],
      replies: [
        { id: "can-you", line: "story.ch5.pond.canYou" },
        { id: "how-many", line: "story.ch5.pond.howMany" },
      ],
    },
    { id: "ooh-a-mirror", panels: [oohAMirror] },
  ],
};
