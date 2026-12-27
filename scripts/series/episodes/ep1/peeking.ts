/** Episode 1, by the ember: nobody opens it, and nobody leaves it alone. */
import type { SceneScript } from "../../engine/scene";

export const PEEK = {
  back: 9.4,
  close: 13.9,
  seconds: 16.6,
} as const;

/** Voltkit and Pyranda whole, and nobody else's nose. */
const THE_TWO = {
  from: { x: 651, y: 462, zoom: 3.55 },
  to: { x: 649, y: 466, zoom: 3.68 },
};

export const PEEKING: SceneScript = {
  name: "ep1-peeking",
  seconds: PEEK.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [PEEK.back, PEEK.close],
  lines: [
    {
      id: "tiny-bit",
      who: "pyranda",
      text: "We could open it a tiny bit.",
      at: 1.2,
      until: 4.1,
    },
    {
      id: "professionals",
      who: "voltkit",
      text: "We’re professionals.\nWe deliver.\nWe don’t peek.",
      at: 4.6,
      until: 9.3,
    },
    {
      id: "your-ear",
      who: "pyranda",
      text: "You’ve had your ear on it for five minutes.",
      at: 9.6,
      until: 13.8,
    },
    {
      id: "professionally",
      who: "voltkit",
      text: "Professionally.",
      at: 14.3,
      until: 16.3,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // All ears: its eyes narrow, and go to what is under the lid.
      { from: 0, mood: "determined", gaze: "right" },
      // On its dignity; its eyes shut on that.
      { from: 7.05, mood: "normal" },
      { from: PEEK.back, mood: "determined", gaze: "right" },
      // Caught: they slide to the one who said it.
      { from: 12.45, mood: "ashamed" },
      { from: PEEK.close, mood: "determined", gaze: "right" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: THE_TWO.from },
    { at: 0, until: PEEK.back, view: THE_TWO.to },
    // Who was there all along.
    { at: PEEK.back, until: PEEK.back, view: { x: 587, y: 440, zoom: 2.55 } },
    { at: PEEK.close, until: PEEK.close, view: THE_TWO.to },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
  ],
  music: [{ from: 0.9, to: 16.5, piece: "whispers" }],
};
