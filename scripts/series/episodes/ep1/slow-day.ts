/** Episode 1, the house on a slow night: who they are, then the knock. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";

export const SLOW = {
  /** The light comes up from the time card's black, and he speaks half a
   *  second later. */
  opens: 0.2,
  lit: 0.5,
  /** Where the camera's way in and their faces begin: before they are seen. */
  comesIn: -1,
  /** Voltkit stops pacing, and folds its arms. */
  stops: 3.75,
  thunder: 4.1,
  /** Cut in on Pyranda, one paw up, and Voltkit beside him: it stays so until
   *  the knock. */
  toPyranda: 4.5,
  asks: 4.55,
  /** Voltkit comes round to that as slowly as it can. */
  comesRound: 8.3,
  answers: 9.5,
  answered: 11.4,
  /** Pyranda goes down behind the bag, and one paw comes up. */
  sinks: 11.7,
  /** He is down there, and has a nut. */
  isDown: 12.4,
  offers: 12.55,
  confesses: 12.75,
  knock: 15.1,
  seconds: 17.3,
} as const;

export const SLOW_DAY: SceneScript = {
  name: "ep1-slow-day",
  seconds: SLOW.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [SLOW.toPyranda, SLOW.knock],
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
      until: SLOW.comesRound,
      captionY: 400,
    },
    {
      id: "you-ate",
      who: "voltkit",
      text: "You ate the sandwich.",
      at: SLOW.answers,
      until: SLOW.answered,
      captionY: 400,
    },
    {
      id: "cold",
      who: "pyranda",
      text: "…It was getting cold.",
      at: SLOW.confesses,
      until: 14.75,
      lifted: 3,
      captionY: 400,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // Reports like a captain; then hears what it has said.
      { from: SLOW.comesIn, mood: "determined" },
      { from: 5.5, mood: "listening" },
      // Not one word in its face.
      { from: 8.45, mood: "normal" },
      { from: 9.1, mood: "normal", gaze: "right" },
      { from: 12.9, mood: "listening", gaze: "right" },
      { from: SLOW.knock, mood: "surprised", sudden: true },
    ],
    pyranda: [
      { from: SLOW.comesIn, mood: "worried" },
      { from: SLOW.thunder + 0.1, mood: "surprised", sudden: true },
      // To Voltkit; off him, while he owns up to it; and back, for the answer.
      { from: SLOW.asks, mood: "worried", gaze: "left" },
      { from: 5.9, mood: "worried", gaze: "down" },
      { from: 8, mood: "worried", gaze: "left" },
      { from: 9.9, mood: "ashamed" },
      { from: SLOW.knock, mood: "surprised", sudden: true },
    ],
  },
  camera: [
    {
      at: SLOW.comesIn,
      until: SLOW.comesIn,
      view: { x: 594, y: 423, zoom: 2.44 },
    },
    {
      at: SLOW.comesIn,
      until: SLOW.toPyranda,
      view: { x: 593, y: 434, zoom: 2.48 },
    },
    // The two of them whole, and the bag; Mossloth is past the edge.
    // Still before he goes down: then he is all that moves.
    cut(SLOW.toPyranda, { x: 662, y: 474, zoom: 3.42 }),
    {
      at: SLOW.toPyranda,
      until: SLOW.answered,
      view: { x: 658, y: 476, zoom: 3.5 },
    },
    {
      at: SLOW.knock,
      until: SLOW.knock,
      view: { x: 588, y: 435, zoom: 2.46 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "rain", at: SLOW.opens, for: SLOW.seconds - SLOW.opens },
    { kind: "sign-creak", at: 0.25 },
    { kind: "thunder-far", at: SLOW.thunder - 0.1, loud: 0.5 },
    { kind: "duck", at: SLOW.sinks + 0.1 },
    { kind: "sign-creak", at: SLOW.knock + 0.25, loud: 0.8 },
  ],
  // Gone just before the knock.
  music: [
    {
      from: SLOW.opens + 0.1,
      to: SLOW.knock - 0.15,
      piece: "slow-night",
      stops: true,
    },
  ],
};
