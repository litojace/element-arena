/**
 * Episode 1, the box knocks in the house, and Mossloth knocks back.
 * Everything the picture and the sound must agree on is a number here.
 */
import type { CharacterId } from "@arena/shared";
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import type { Line } from "../../engine/speech";
import { fromDb } from "../../sound/dsp";
import { TABLE_SEEN } from "./on-the-table";
import { ROARS_DB } from "./the-box-alone";

/** The moments the scene turns on, in seconds. */
export const BEATS = {
  /** Before anybody speaks: the window, and what the lightning shows there.
   *  Then the camera comes down to the three round the box. */
  opens: -1.3,
  flash: -0.65,
  thunder: -0.47,
  comesDown: [0.25, 2.05],
  asks: 2.2,
  /** Pyranda's smile, once it has said so: nobody believes it. */
  smiles: [5.7, 6.4],
  /** Cut: in on Mossloth; and back out before the knock. */
  toMossloth: 6.2,
  /** Pyranda shrinks back from what he has said, before that cut. */
  shrinks: [5.82, 6.2],
  toWide: 8.8,
  /** Mossloth's paw, up at the box, and down. */
  points: [6.35, 7],
  lowers: [8.8, 9.35],
  answers: 6.7,
  /** Voltkit isn't sure any more: did it hear that? */
  doubts: 7.2,
  knock: 9.7,
  /** Then it strikes close by: the light first, the crack almost with it; the
   *  lamp jerks, and goes. */
  strikes: 10.07,
  cracks: 10.13,
  lampJerks: 10.23,
  lampOut: 10.42,
  scream: 10.95,
  /** Voltkit is off the stump, up to the pole. */
  leaps: 11.3,
  /** Both have jumped by now, in the dark. */
  hidden: 12.1,
  ember: 12.5,
  toCeiling: 13.6,
  cries: 13.95,
  toTable: 16,
  raps: [17.45, 17.82],
  /** One eye out of the tail; then the box answers. */
  peeks: 18.3,
  replies: [19.25, 19.63],
  polite: 21.1,
  nods: 20.4,
  seconds: 22.8,
} as const;

/** Close on the window: its glass from edge to edge. */
const AT_WINDOW = { x: 430, y: 284, zoom: 8 } as const;

const LINES: readonly Line<CharacterId>[] = [
  {
    id: "wind",
    who: "pyranda",
    text: "It was just the wind… right?",
    at: BEATS.asks,
    until: 6,
  },
  {
    id: "wind-doesnt",
    who: "mossloth",
    text: "…Wind doesn’t knock.",
    at: BEATS.answers,
    until: 8.7,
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
    until: 22.7,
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

/** The nearest thunder of the film, right after a knock: the recording's crack,
 *  and with it, not after it as at the door, its second blow and the roll. */
const NEAREST = {
  underMore: 7,
  peaks: -0.2,
  risesFor: 0.012,
  throughHush: true,
} as const;
const CRACK = {
  ...{ ...NEAREST, loud: fromDb(ROARS_DB) },
  rolls: [
    { after: 0.14, db: 0 },
    { after: 0.3, db: -40 },
    { after: 0.34, db: -80 },
  ],
} as const;
const ROLL = {
  ...{ ...NEAREST, loud: fromDb(ROARS_DB + 2), skips: 0.46 },
  // It rolls on under the scream, and is gone before the next words.
  rolls: [
    { after: 0.5, db: 0 },
    { after: 0.8, db: 5 },
    { after: 2.2, db: 6 },
    { after: 3.3, db: -14 },
    { after: 3.7, db: -80 },
  ],
} as const;

const [rap1, rap2] = BEATS.raps;
const [reply1, reply2] = BEATS.replies;

export const FIRST_KNOCK: SceneScript = {
  name: "ep1-first-knock",
  seconds: BEATS.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [BEATS.toMossloth, BEATS.toWide, BEATS.toCeiling, BEATS.toTable],
  lines: LINES,
  screams: SCREAMS,
  faces: {
    voltkit: [
      { from: BEATS.opens, mood: "listening", gaze: "down" },
      { from: 5.7, mood: "listening", gaze: "right" },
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
      until: BEATS.comesDown[0] + 1.25,
      view: { x: 700, y: 262, zoom: 4.4 },
    },
    {
      at: BEATS.comesDown[0] + 0.45,
      until: BEATS.comesDown[1],
      view: { x: 614, y: 461, zoom: 2.5 },
    },
    { at: BEATS.asks, until: 6.1, view: { x: 617, y: 452, zoom: 2.55 } },
    // (Pyranda's nose stays out of the picture, on the right.)
    cut(BEATS.toMossloth, { x: 533, y: 485, zoom: 3.6 }),
    {
      at: BEATS.toMossloth,
      until: BEATS.toWide,
      // (And he is still beyond it as he creeps back.)
      view: { x: 520, y: 485, zoom: 3.68 },
    },
    // Wide again, and nothing moves: then it knocks.
    cut(BEATS.toWide, { x: 640, y: 446, zoom: 2.6 }),
    // Back out in the dark: the whole room, when the ember comes up.
    { at: BEATS.scream, until: 12, view: { x: 639, y: 440, zoom: 2.58 } },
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
    // Still, and the same as after the next scene's close one: what stands on the
    // table is then as large, and at the same place in the picture.
    cut(BEATS.toTable, TABLE_SEEN),
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: BEATS.knock,
      to: BEATS.lampOut,
      // Over the three of them.
      y: 620,
      sound: { x: 540, size: 140, tilt: -0.06 },
    },
    {
      text: "AAAAH!",
      from: BEATS.scream,
      to: BEATS.scream + 1.15,
      y: 1190,
      sound: { x: 478, size: 104, tilt: -0.05 },
    },
    {
      text: "knock",
      from: rap1,
      to: rap1 + 1.1,
      // By the paw that knocks; then, over the box, by what answers.
      y: 965,
      sound: { x: 420, size: 84, tilt: -0.12 },
    },
    {
      text: "knock",
      from: rap2,
      to: rap2 + 1.1,
      y: 865,
      sound: { x: 510, size: 84, tilt: 0.08 },
    },
    {
      text: "knock",
      from: reply1,
      to: reply1 + 1.2,
      y: 995,
      sound: { x: 480, size: 84, tilt: 0.06 },
    },
    {
      text: "knock",
      from: reply2,
      to: reply2 + 1.2,
      y: 890,
      sound: { x: 530, size: 84, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: BEATS.opens, for: BEATS.seconds - BEATS.opens },
    { kind: "thunder-near", at: BEATS.thunder, loud: 0.8 },
    // (In the dark the rain stays far off: light and sound come back together.)
    {
      kind: "box-knock",
      at: BEATS.knock,
      loud: 1.25,
      quietFor: BEATS.ember - BEATS.knock,
    },
    { kind: "thunder-near", at: BEATS.cracks, ...CRACK },
    { kind: "thunder-near", at: BEATS.cracks, ...ROLL },
    { kind: "lamp-out", at: BEATS.lampJerks },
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
