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
  toBoth: 11.75,
  out: [11.8, 12.05],
  tells: 12.25,
  toPupils: 15.95,
  slide: 16.35,
  says: 16.75,
  seconds: 18.4,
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
      captionY: 280,
    },
    {
      id: "ear-dry",
      who: "pyranda",
      text: "Your ear’s been on it for five minutes.",
      at: PEEK.tells,
      until: 15.85,
    },
    {
      id: "professionally",
      who: "voltkit",
      text: "Professionally.",
      at: PEEK.says,
      until: 18.3,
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
    { at: 0, until: 0, view: { x: 700, y: 526, zoom: 3.32 } },
    { at: 0, until: PEEK.toEar, view: { x: 700, y: 528, zoom: 3.42 } },
    { at: PEEK.toEar, until: PEEK.toEar, view: { x: 594, y: 474, zoom: 4.68 } },
    { at: PEEK.toEar, until: 11.7, view: { x: 594, y: 474, zoom: 4.8 } },
    {
      at: PEEK.toBoth,
      until: PEEK.toBoth,
      view: { x: 689, y: 465, zoom: 3.08 },
    },
    {
      at: PEEK.toPupils,
      until: PEEK.toPupils,
      view: { x: 602, y: 480, zoom: 5.2 },
    },
    { at: PEEK.toPupils, until: 18.4, view: { x: 602, y: 479, zoom: 5.3 } },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
    { kind: "static", at: PEEK.toEar, for: 5, loud: 0.35 },
  ],
  music: [{ from: 0.5, to: 16.3, piece: "whispers" }],
};
