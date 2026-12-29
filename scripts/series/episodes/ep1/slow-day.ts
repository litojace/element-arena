/** Episode 1, the house on a slow night: who they are, then the knock. */
import { cut } from "../../engine/camera";
import { cardSound } from "../../engine/end-cards";
import type { SceneScript } from "../../engine/scene";

export const SLOW = {
  /** Before its own first second: which night this is, in small words; gone
   *  before anybody speaks. */
  opens: -1,
  earlier: [-0.8, 0.62],
  /** Voltkit stops pacing, and folds its arms. */
  stops: 3.75,
  thunder: 4.1,
  /** Cut in on Pyranda, one paw up. */
  toPyranda: 4.5,
  asks: 4.55,
  /** Cut in on Voltkit, who comes round to that as slowly as it can. */
  toVoltkit: 8.3,
  answers: 9.5,
  /** Cut back out: they are two again. */
  toBoth: 11.4,
  /** Pyranda goes down behind the bag, and one paw comes up. */
  sinks: 11.7,
  /** Cut in on the paw and the one it is held out to. */
  toNut: 12.4,
  offers: 12.55,
  confesses: 12.75,
  knock: 15.1,
  seconds: 17.3,
} as const;

export const SLOW_DAY: SceneScript = {
  name: "ep1-slow-day",
  seconds: SLOW.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [SLOW.toPyranda, SLOW.toVoltkit, SLOW.toBoth, SLOW.toNut, SLOW.knock],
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
      until: SLOW.toVoltkit,
      captionY: 400,
    },
    {
      id: "you-ate",
      who: "voltkit",
      text: "You ate the sandwich.",
      at: SLOW.answers,
      until: SLOW.toBoth,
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
      { from: SLOW.opens, mood: "determined" },
      { from: 5.5, mood: "listening" },
      // Not one word in its face.
      { from: 8.45, mood: "normal" },
      { from: 9.1, mood: "normal", gaze: "right" },
      { from: 12.9, mood: "listening", gaze: "right" },
      { from: SLOW.knock, mood: "surprised", sudden: true },
    ],
    pyranda: [
      { from: SLOW.opens, mood: "worried" },
      { from: SLOW.thunder + 0.1, mood: "surprised", sudden: true },
      { from: SLOW.asks, mood: "worried", gaze: "left" },
      { from: 9.9, mood: "ashamed" },
      { from: SLOW.knock, mood: "surprised", sudden: true },
    ],
  },
  camera: [
    { at: SLOW.opens, until: SLOW.opens, view: { x: 594, y: 423, zoom: 2.44 } },
    {
      at: SLOW.opens,
      until: SLOW.toPyranda,
      view: { x: 594, y: 435, zoom: 2.52 },
    },
    cut(SLOW.toPyranda, { x: 730, y: 480, zoom: 4.5 }),
    {
      at: SLOW.toPyranda,
      until: SLOW.toVoltkit,
      view: { x: 730, y: 480, zoom: 4.65 },
    },
    cut(SLOW.toVoltkit, { x: 577, y: 471, zoom: 4.9 }),
    {
      at: SLOW.toVoltkit,
      until: SLOW.toBoth,
      view: { x: 577, y: 471, zoom: 5.2 },
    },
    cut(SLOW.toBoth, { x: 640, y: 470, zoom: 3.4 }),
    {
      at: SLOW.toNut,
      until: SLOW.toNut,
      view: { x: 594, y: 474, zoom: 3.44 },
    },
    { at: SLOW.toNut, until: 15, view: { x: 594, y: 476, zoom: 3.52 } },
    {
      at: SLOW.knock,
      until: SLOW.knock,
      view: { x: 594, y: 435, zoom: 2.52 },
    },
  ],
  soundWords: [
    {
      text: "Earlier that night",
      from: SLOW.earlier[0],
      to: SLOW.earlier[1],
      y: 690,
      sound: { x: 540, size: 66, tilt: 0 },
    },
  ],
  sounds: [
    cardSound("card-small", SLOW.earlier[0]),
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
