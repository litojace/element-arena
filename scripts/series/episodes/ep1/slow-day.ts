/** Episode 1, the house on a slow night: who they are, then the knock. */
import type { SceneScript } from "../../engine/scene";

export const SLOW = {
  /** Voltkit stops pacing, and folds its arms. */
  stops: 3.75,
  thunder: 4.1,
  asks: 4.55,
  answers: 9.55,
  /** Pyranda goes down behind the bag, and one paw comes up. */
  sinks: 11.7,
  offers: 12.55,
  confesses: 12.75,
  knock: 15.1,
  seconds: 17.3,
} as const;

export const SLOW_DAY: SceneScript = {
  name: "ep1-slow-day",
  seconds: SLOW.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [
    {
      id: "day-thirty",
      who: "voltkit",
      text: "Day thirty. Deliveries: zero.",
      at: 0.7,
      until: 3.8,
      captionY: 400,
    },
    {
      id: "um-sandwich",
      who: "pyranda",
      text: "Um… we delivered a sandwich.",
      at: 5,
      until: 8.5,
      captionY: 400,
    },
    {
      id: "you-ate",
      who: "voltkit",
      text: "You ate the sandwich.",
      at: SLOW.answers,
      until: 11.6,
      captionY: 400,
    },
    {
      id: "cold",
      who: "pyranda",
      text: "…It was getting cold.",
      at: SLOW.confesses,
      until: 14.75,
      captionY: 400,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // Reports like a captain; then hears what it has said.
      { from: 0, mood: "determined" },
      { from: 5.5, mood: "listening" },
      // Not one word in its face.
      { from: 8.45, mood: "normal" },
      { from: 9.1, mood: "normal", gaze: "right" },
      { from: 12.9, mood: "listening", gaze: "right" },
      { from: SLOW.knock, mood: "surprised", sudden: true },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: SLOW.thunder + 0.1, mood: "surprised", sudden: true },
      { from: SLOW.asks, mood: "worried", gaze: "left" },
      { from: 9.9, mood: "ashamed" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { x: 604, y: 396, zoom: 2.56 } },
    { at: 0, until: 13, view: { x: 604, y: 408, zoom: 2.66 } },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: 0, for: SLOW.seconds },
    { kind: "sign-creak", at: 0.25 },
    { kind: "thunder", at: SLOW.thunder - 0.1, loud: 0.5 },
    { kind: "sign-creak", at: SLOW.knock + 0.25, loud: 0.8 },
  ],
  // Gone just before the knock.
  music: [
    { from: 0.1, to: SLOW.knock - 0.15, piece: "slow-night", stops: true },
  ],
};
