/**
 * Episode 1, "the box knocks in the house" (the script's 0:45): the voice
 * test. Everything the picture and the sound must agree on is a number here.
 */
import type { CharacterId } from "@arena/shared";
import type { SceneScript } from "../../engine/scene";
import type { Line } from "../../engine/speech";

/** The moments the scene turns on, in seconds. */
export const BEATS = {
  /** The last of the tune is gone: only rain from here. */
  musicOut: 1.9,
  knock: 11,
  lampOut: 11.22,
  scream: 12,
  /** Both have jumped by now, in the dark. */
  hidden: 13.15,
  ember: 14.3,
  toCeiling: 16,
  toTable: 20.3,
  raps: [22, 22.36],
  answers: [23.7, 24.06],
  polite: 25.6,
  tune: 28.1,
} as const;

const LINES: readonly Line<CharacterId>[] = [
  {
    id: "wind",
    who: "pyranda",
    text: "It was just the wind… right?",
    at: 2.4,
    until: 5.7,
  },
  {
    id: "wind-doesnt",
    who: "mossloth",
    text: "…Wind doesn’t knock.",
    at: 6.7,
    until: 10,
  },
  {
    id: "boxes",
    who: "voltkit",
    text: "Boxes don’t knock!",
    at: 17.1,
    until: 20.2,
    // Under them, clear of a face that hangs upside down.
    captionY: 1096,
  },
  {
    id: "polite",
    who: "mossloth",
    text: "…Polite.",
    // Below whoever hangs from the rafter.
    captionY: 600,
    at: 25.6,
    until: 28.6,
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
const [answer1, answer2] = BEATS.answers;

export const FIRST_KNOCK: SceneScript = {
  name: "ep1-first-knock",
  seconds: 30,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: LINES,
  screams: SCREAMS,
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: 8.6, mood: "listening" },
      { from: BEATS.knock + 0.06, mood: "surprised" },
      // (Only eyes shine in the dark, no brow.)
      { from: BEATS.lampOut + 0.03, mood: "normal" },
      { from: BEATS.hidden, mood: "surprised" },
      { from: 20.2, mood: "worried" },
    ],
    pyranda: [
      { from: 0, mood: "listening" },
      { from: 2.2, mood: "worried" },
      { from: BEATS.knock + 0.09, mood: "surprised" },
      { from: BEATS.lampOut + 0.03, mood: "normal" },
    ],
  },
  // Everyone is whole in every resting picture, and the rafter is its top.
  camera: [
    { at: 0, until: 0, view: { x: 606, y: 461, zoom: 2.55 } },
    // One slow turn in on the box, all the way to the knock.
    { at: 0.3, until: 10.9, view: { x: 606, y: 438, zoom: 2.72 } },
    // Cut to Voltkit and back: a move in would slice whoever is at the sides.
    {
      at: BEATS.toCeiling,
      until: BEATS.toCeiling,
      view: { x: 706, y: 260, zoom: 4.9 },
    },
    {
      at: BEATS.toTable,
      until: BEATS.toTable,
      view: { x: 606, y: 442, zoom: 2.68 },
    },
    { at: 22.4, until: 27, view: { x: 604, y: 436, zoom: 2.74 } },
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
      to: BEATS.scream + 1.3,
      y: 1215,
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
      from: answer1,
      to: answer1 + 1.2,
      y: 790,
      sound: { x: 455, size: 84, tilt: 0.06 },
    },
    {
      text: "knock",
      from: answer2,
      to: answer2 + 1.2,
      y: 660,
      sound: { x: 630, size: 84, tilt: -0.08 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: 30 },
    { kind: "box-knock", at: BEATS.knock, loud: 1.25 },
    { kind: "lamp-out", at: BEATS.lampOut },
    { kind: "jump", at: BEATS.scream + 0.1 },
    { kind: "tail-wrap", at: BEATS.scream + 0.75 },
    { kind: "ceiling-grab", at: BEATS.hidden - 0.2 },
    { kind: "ember", at: BEATS.ember },
    { kind: "static", at: 16.3, for: 4 },
    { kind: "lid-rap", at: rap1 },
    { kind: "lid-rap", at: rap2, loud: 0.9 },
    { kind: "box-knock", at: answer1, loud: 0.8 },
    { kind: "box-knock", at: answer2, loud: 0.72 },
  ],
  music: [
    { from: 0, to: BEATS.musicOut, piece: "tune-ends" },
    { from: BEATS.tune, to: BEATS.tune + 2.75, piece: "tune-button" },
  ],
};
