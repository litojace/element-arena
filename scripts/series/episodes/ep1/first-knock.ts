/**
 * Episode 1, the box knocks in the house, and Mossloth knocks back.
 * Everything the picture and the sound must agree on is a number here.
 */
import type { CharacterId } from "@arena/shared";
import type { SceneScript } from "../../engine/scene";
import type { Line } from "../../engine/speech";

/** The moments the scene turns on, in seconds. */
export const BEATS = {
  /** Before anybody speaks: the window, and what the lightning shows there.
   *  Then the camera comes down to the three round the box. */
  opens: -2.4,
  flash: -1.75,
  thunder: -0.8,
  comesDown: [-0.85, 0.95],
  asks: 1.1,
  /** Pyranda's smile, once it has said so: nobody believes it. */
  smiles: [4.5, 6.4],
  /** Mossloth's paw, up at the box, and down. */
  points: [5.6, 6.3],
  lowers: [8.1, 8.7],
  answers: 6.45,
  knock: 9.7,
  lampOut: 9.92,
  scream: 10.55,
  /** Both have jumped by now, in the dark. */
  hidden: 11.7,
  ember: 12.4,
  toCeiling: 13.6,
  cries: 13.95,
  toTable: 16,
  raps: [17.45, 17.82],
  /** One eye out of the tail; then the lid answers. */
  peeks: 18.3,
  replies: [19.25, 19.63],
  polite: 21.1,
  nods: 20.4,
  seconds: 23.4,
} as const;

/** Close on the window: its glass from edge to edge. */
const AT_WINDOW = { x: 430, y: 284, zoom: 8 } as const;

const LINES: readonly Line<CharacterId>[] = [
  {
    id: "wind",
    who: "pyranda",
    text: "It was just the wind… right?",
    at: BEATS.asks,
    until: 4.9,
  },
  {
    id: "wind-doesnt",
    who: "mossloth",
    text: "…Wind doesn’t knock.",
    at: BEATS.answers,
    until: 8.6,
  },
  {
    id: "boxes",
    who: "voltkit",
    text: "Boxes don’t knock!",
    at: BEATS.cries,
    until: 15.9,
    said: "shouted",
    // Under them, clear of a face that hangs upside down.
    captionY: 1200,
  },
  {
    id: "polite",
    who: "mossloth",
    text: "…Polite.",
    // Below whoever hangs from the rafter.
    captionY: 600,
    at: BEATS.polite,
    until: 23.1,
  },
];

/** The scream each lets out: a voice with no words. */
const SCREAMS: readonly Line<CharacterId>[] = [
  {
    id: "scream-voltkit",
    who: "voltkit",
    text: "",
    at: BEATS.scream,
    until: BEATS.scream + 1.2,
    said: "shouted",
  },
  {
    id: "scream-pyranda",
    who: "pyranda",
    text: "",
    at: BEATS.scream + 0.14,
    until: BEATS.scream + 1.2,
    said: "shouted",
  },
];

const [rap1, rap2] = BEATS.raps;
const [reply1, reply2] = BEATS.replies;

export const FIRST_KNOCK: SceneScript = {
  name: "ep1-first-knock",
  seconds: BEATS.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [BEATS.toCeiling, BEATS.toTable],
  lines: LINES,
  screams: SCREAMS,
  faces: {
    voltkit: [
      { from: BEATS.opens, mood: "listening", gaze: "down" },
      { from: 4.6, mood: "listening", gaze: "right" },
      { from: 6.9, mood: "listening", gaze: "left" },
      { from: 8.7, mood: "listening", gaze: "down" },
      { from: BEATS.knock, mood: "surprised", sudden: true },
      // (Only eyes shine in the dark, no brow.)
      { from: BEATS.lampOut + 0.03, mood: "normal", sudden: true },
      { from: BEATS.hidden, mood: "surprised", sudden: true },
    ],
    pyranda: [
      { from: BEATS.opens, mood: "worried" },
      { from: BEATS.knock, mood: "surprised", sudden: true },
      { from: BEATS.lampOut + 0.03, mood: "normal", sudden: true },
    ],
  },
  // Everyone is whole in every resting picture, and the rafter is its top.
  camera: [
    {
      at: BEATS.opens,
      until: BEATS.opens,
      view: { ...AT_WINDOW, y: 281, zoom: 7.7 },
    },
    { at: BEATS.opens, until: BEATS.comesDown[0], view: AT_WINDOW },
    // Round by the lamp: the second move takes over while the first goes on.
    {
      at: BEATS.comesDown[0],
      until: 0.4,
      view: { x: 700, y: 262, zoom: 4.4 },
    },
    {
      at: BEATS.comesDown[0] + 0.45,
      until: BEATS.comesDown[1],
      view: { x: 614, y: 461, zoom: 2.5 },
    },
    // One slow turn in on the box, all the way to the knock.
    { at: BEATS.asks, until: 9.6, view: { x: 614, y: 446, zoom: 2.7 } },
    // Back out in the dark: the whole room, when the ember comes up.
    { at: BEATS.scream, until: 12, view: { x: 612, y: 440, zoom: 2.62 } },
    {
      at: BEATS.toCeiling,
      until: BEATS.toCeiling,
      view: { x: 705, y: 220, zoom: 4 },
    },
    {
      at: BEATS.toCeiling,
      until: BEATS.toTable,
      view: { x: 705, y: 223, zoom: 4.14 },
    },
    {
      at: BEATS.toTable,
      until: BEATS.toTable,
      view: { x: 612, y: 440, zoom: 2.62 },
    },
    { at: 17, until: 21, view: { x: 611, y: 438, zoom: 2.68 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: BEATS.knock,
      to: BEATS.scream - 0.1,
      y: 430,
      sound: { x: 540, size: 168, tilt: -0.07 },
    },
    {
      text: "AAAAH!",
      from: BEATS.scream,
      to: BEATS.scream + 1.15,
      y: 1340,
      sound: { x: 532, size: 104, tilt: -0.05 },
    },
    {
      text: "knock",
      from: rap1,
      to: rap1 + 1.1,
      y: 650,
      sound: { x: 330, size: 84, tilt: -0.12 },
    },
    {
      text: "knock",
      from: rap2,
      to: rap2 + 1.1,
      y: 520,
      sound: { x: 500, size: 84, tilt: 0.08 },
    },
    {
      text: "knock",
      from: reply1,
      to: reply1 + 1.2,
      y: 790,
      sound: { x: 455, size: 84, tilt: 0.06 },
    },
    {
      text: "knock",
      from: reply2,
      to: reply2 + 1.2,
      y: 660,
      sound: { x: 630, size: 84, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: BEATS.opens, for: BEATS.seconds - BEATS.opens },
    { kind: "thunder", at: BEATS.thunder, loud: 0.7 },
    { kind: "box-knock", at: BEATS.knock, loud: 1.25 },
    { kind: "lamp-out", at: BEATS.lampOut },
    // Up go two eyes; what they got hold of is heard once the cry is over.
    { kind: "zip", at: BEATS.scream + 0.5 },
    { kind: "twang", at: BEATS.hidden + 0.1 },
    { kind: "curl", at: BEATS.hidden + 0.5 },
    { kind: "ember", at: BEATS.ember },
    { kind: "static", at: BEATS.toCeiling, for: 2.3 },
    { kind: "lid-rap", at: rap1 },
    { kind: "lid-rap", at: rap2, loud: 0.9 },
    { kind: "box-knock", at: reply1, loud: 0.6 },
    { kind: "box-knock", at: reply2, loud: 0.54 },
  ],
  // Not a note: the box has the floor.
  music: [],
};
