/** Episode 1, by the ember: nobody opens it, and nobody leaves it alone. */
import type { SceneScript } from "../../engine/scene";

export const PEEK = {
  toVoltkit: 4.3,
  back: 9.4,
  close: 13.9,
  seconds: 16.6,
} as const;

export const PEEKING: SceneScript = {
  name: "ep1-peeking",
  seconds: PEEK.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [PEEK.toVoltkit, PEEK.back, PEEK.close],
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
  camera: [
    { at: 0, until: 0, view: { x: 690, y: 470, zoom: 3.6 } },
    { at: 0, until: 4.2, view: { x: 694, y: 476, zoom: 3.8 } },
    {
      at: PEEK.toVoltkit,
      until: PEEK.toVoltkit,
      view: { x: 602, y: 446, zoom: 4.1 },
    },
    { at: PEEK.toVoltkit, until: 9.3, view: { x: 602, y: 448, zoom: 4.4 } },
    { at: PEEK.back, until: PEEK.back, view: { x: 606, y: 440, zoom: 2.72 } },
    { at: PEEK.close, until: PEEK.close, view: { x: 602, y: 446, zoom: 4.7 } },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: PEEK.seconds, loud: 0.9 },
    { kind: "fire", at: 0, for: PEEK.seconds, loud: 0.35 },
  ],
  music: [{ from: 0.4, to: 16.3, piece: "whispers" }],
};
