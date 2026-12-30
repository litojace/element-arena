/** Episode 1, by the ember: nobody opens it, and nobody leaves it alone. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { TABLE_SEEN } from "./on-the-table";

export const PEEK = {
  /** One chestnut over the table, and the paw back into the fur. */
  slides: [0.35, 1.65],
  leaves: [1.7, 2.4],
  asks: 1.8,
  /** Voltkit comes down again on the far side of Pyranda, out of the picture
   *  but for his tail: from when until when; and is down, one paw
   *  right after the other. */
  comesDown: [3.7, 4.5],
  pats: 4.78,
  /** Whose ear is on the lid. */
  toEar: 5.1,
  claims: 5.4,
  /** Pyranda comes right out of his tail, for this: from when until when. */
  unrolls: [9.5, 9.8],
  tells: 9.9,
  /** Told so, nobody says a word; only his eyes move. That is the joke. */
  waits: 12.4,
  slide: 12.8,
  says: 13.2,
  seconds: 14.7,
} as const;

export const PEEKING: SceneScript = {
  name: "ep1-peeking",
  seconds: PEEK.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [PEEK.toEar],
  lines: [
    {
      id: "breathe",
      who: "pyranda",
      text: "Shouldn’t we… check if it can breathe?",
      at: PEEK.asks,
      until: PEEK.toEar,
      early: 0.15,
    },
    {
      id: "professionals",
      who: "voltkit",
      text: "We’re professionals.\nWe deliver.\nWe don’t peek.",
      at: PEEK.claims,
      until: PEEK.unrolls[0],
      early: 0.2,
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
      { from: PEEK.waits, mood: "listening", gaze: "left" },
      // Told so: nothing moves but its eyes.
      { from: PEEK.slide, mood: "listening", gaze: "right", sudden: true },
    ],
    pyranda: [{ from: 0, mood: "gentle" }],
  },
  camera: [
    // The ball, a nut, the table's edge: what goes on at the box is not seen;
    // nor is the dark floor below the rug.
    { at: 0, until: 0, view: { x: 773, y: 516, zoom: 5.5 } },
    { at: 0, until: PEEK.toEar, view: { x: 773, y: 517, zoom: 5.6 } },
    // And back out, all of them whole: it stays so to the end.
    cut(PEEK.toEar, TABLE_SEEN),
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
    // Two soft paws on the rug, close together: no knock at all.
    { kind: "steps", at: PEEK.pats, lands: [0, 0.14], unseen: true, loud: 0.8 },
    { kind: "uncurl", at: PEEK.unrolls[0], loud: 1.3 },
    { kind: "static", at: PEEK.toEar, for: 4.2, loud: 0.35 },
  ],
  music: [{ from: 0.3, to: PEEK.slide, piece: "whispers" }],
};
