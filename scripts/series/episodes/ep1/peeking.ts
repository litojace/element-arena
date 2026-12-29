/** Episode 1, by the ember: nobody opens it, and nobody leaves it alone. */
import type { SceneScript } from "../../engine/scene";

export const PEEK = {
  /** One chestnut over the table, and the paw back into the fur. */
  slides: [0.7, 2.3],
  leaves: [2.6, 3.4],
  asks: 2.6,
  /** Whose ear is on the lid. */
  toEar: 6.6,
  claims: 7.0,
  /** Right out of the tail, for this. */
  toBoth: 11.8,
  tells: 12.25,
  /** Told so, nobody says a word; only his eyes move. That is the joke. */
  toPupils: 14.8,
  slide: 15.1,
  says: 15.5,
  seconds: 17,
} as const;

export const PEEKING: SceneScript = {
  name: "ep1-peeking",
  seconds: PEEK.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [PEEK.toEar, PEEK.toBoth, PEEK.toPupils],
  lines: [
    {
      id: "breathe",
      who: "pyranda",
      text: "Shouldn’t we… check if it can breathe?",
      at: PEEK.asks,
      until: 6.4,
    },
    {
      id: "professionals",
      who: "voltkit",
      text: "We’re professionals.\nWe deliver.\nWe don’t peek.",
      at: PEEK.claims,
      until: 11.6,
    },
    {
      id: "ear-dry",
      who: "pyranda",
      text: "Your ear’s been on it for five minutes.",
      at: PEEK.tells,
      until: PEEK.says,
      early: 0.3,
    },
    {
      id: "professionally",
      who: "voltkit",
      text: "Professionally.",
      at: PEEK.says,
      until: PEEK.seconds,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // All ears, with its eyes on what is under the lid.
      { from: 0, mood: "listening", gaze: "down" },
      { from: PEEK.toPupils, mood: "listening", gaze: "left" },
      // Told so: nothing moves but its eyes.
      { from: PEEK.slide, mood: "listening", gaze: "right", sudden: true },
    ],
    pyranda: [{ from: 0, mood: "gentle" }],
  },
  camera: [
    { at: 0, until: 0, view: { x: 672, y: 524, zoom: 3.06 } },
    { at: 0, until: PEEK.toEar, view: { x: 672, y: 526, zoom: 3.1 } },
    { at: PEEK.toEar, until: PEEK.toEar, view: { x: 603, y: 481, zoom: 3.62 } },
    { at: PEEK.toEar, until: 11.7, view: { x: 603, y: 481, zoom: 3.7 } },
    {
      at: PEEK.toBoth,
      until: PEEK.toBoth,
      view: { x: 674, y: 502, zoom: 2.9 },
    },
    {
      at: PEEK.toPupils,
      until: PEEK.toPupils,
      view: { x: 612, y: 491, zoom: 4.1 },
    },
    {
      at: PEEK.toPupils,
      until: PEEK.seconds,
      view: { x: 612, y: 491, zoom: 4.15 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
    { kind: "static", at: PEEK.toEar, for: 5, loud: 0.35 },
  ],
  music: [{ from: 0.5, to: PEEK.slide, piece: "whispers" }],
};
