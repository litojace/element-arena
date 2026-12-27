/** Episode 1, by the ember: nobody opens it, and nobody leaves it alone. */
import type { SceneScript } from "../../engine/scene";

export const PEEK = {
  back: 9.4,
  close: 13.9,
  seconds: 16.6,
} as const;

/** Voltkit and Pyranda whole, and nobody else's nose. */
const THE_TWO = {
  from: { x: 689, y: 462, zoom: 3.08 },
  to: { x: 689, y: 465, zoom: 3.17 },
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
      // Up from behind the box: nobody there, nobody there.
      { from: 0, mood: "normal" },
      { from: 1.35, mood: "normal", gaze: "left" },
      { from: 2.05, mood: "normal", gaze: "right" },
      // All ears: its eyes narrow, and go to what is under the lid.
      { from: 2.7, mood: "determined", gaze: "down" },
      // "We don't peek", with an ear on it: they slide to who asked.
      { from: 7.05, mood: "ashamed", gaze: "right" },
      { from: PEEK.back, mood: "determined", gaze: "down" },
      { from: 12.45, mood: "ashamed", gaze: "right" },
      { from: PEEK.close, mood: "determined", gaze: "down" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: THE_TWO.from },
    { at: 0, until: PEEK.back, view: THE_TWO.to },
    // Who was there all along.
    { at: PEEK.back, until: PEEK.back, view: { x: 617, y: 440, zoom: 2.25 } },
    { at: PEEK.close, until: PEEK.close, view: THE_TWO.to },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
  ],
  music: [{ from: 0.9, to: 16.5, piece: "whispers" }],
};
