/** Episode 1, the morning: a number, and six clean paws. */
import { cut } from "../../engine/camera";
import type { SceneScript } from "../../engine/scene";
import { CAMP } from "./the-road";

export const NINE = {
  /** Voltkit opens its eyes, and its head comes up. */
  wakes: 4.05,
  answers: 5.15,
  /** Pyranda looks at the number; across at Voltkit, from when to when; and at
   *  the number again each time. */
  glances: [
    [0.8, 2.2],
    [3, 5.55],
  ],
  /** Cut: the box alone. */
  toBox: 6.8,
  /** Cut: all three awake; then whose paws are looked at from when. */
  all: 8.7,
  own: 8.85,
  pyrandas: 9.7,
  mossloths: 11.2,
  /** Each shakes its head: from when, how many times, and for how long. */
  shakes: {
    voltkit: { at: 8.7, times: 2, takes: 0.5 },
    pyranda: { at: 10.94, times: 3, takes: 0.5 },
    mossloth: { at: 12.74, times: 1, takes: 0.8 },
  },
  /** They look at each other; the tail sinks. */
  sinks: 12.9,
  /** Cut in on Pyranda and the number. */
  toPyranda: 13.4,
  whispers: 13.8,
  /** While it says so its eyes are on the number; then they come up. */
  reads: [13.4, 15.1],
  seconds: 16.1,
} as const;

/** The two of them whole, side by side; Mossloth is out of the picture. */
const OVER_IT = { x: 1641, y: 534, zoom: 3 } as const;
/** The box and its number, and nobody's half a face. */
const BOX_ONLY = { x: CAMP.box.x, y: CAMP.box.y - 7, zoom: 8.4 } as const;
/** Pyranda and the box, whole. */
const NEAR_PYRANDA = { x: 1645, y: 640, zoom: 4.3 } as const;
/** The two that answer at once; then the one that does not, with both of
 *  Voltkit's eyes on it, and none of the box's words. */
const TWO_PAIRS = { x: 1600, y: 600, zoom: 3.4 } as const;
const THIRD_PAIR = { x: 1406, y: 606, zoom: 3.6 } as const;
/** The three of them, the morning after: where the last scene begins too. */
export const ALL_THREE = { x: 1507, y: 566, zoom: 2.32 } as const;

export const NINE_IT_IS: SceneScript = {
  name: "ep1-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [NINE.toBox, NINE.all, NINE.mossloths, NINE.toPyranda],
  lines: [
    {
      id: "volt-number",
      who: "pyranda",
      text: "Volt… did you change the number?",
      at: 0.95,
      until: 4.15,
      said: "whispered",
    },
    {
      id: "what-number-sleepy",
      who: "voltkit",
      text: "What number?",
      at: NINE.answers,
      until: 6.75,
      lifted: -3,
    },
    {
      id: "not-me-voltkit",
      who: "voltkit",
      text: "Not me!",
      at: 9,
      until: 9.8,
    },
    {
      id: "not-me-pyranda",
      who: "pyranda",
      text: "Not me!",
      at: 9.82,
      until: 11.2,
    },
    {
      id: "not-me-mossloth",
      who: "mossloth",
      text: "…Not me.",
      at: 11.35,
      until: 12.87,
    },
    {
      id: "counting",
      who: "pyranda",
      text: "It’s counting down.",
      at: NINE.whispers,
      until: 15.85,
      lifted: 2,
      said: "whispered",
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: NINE.wakes, mood: "gentle" },
      { from: NINE.all, mood: "surprised" },
      { from: NINE.sinks, mood: "worried" },
    ],
    // At the number; at who might have done it; at it, and at them again.
    pyranda: [
      { from: 0, mood: "surprised", gaze: "down" },
      ...NINE.glances.flatMap(([across, down]) => [
        { from: across, mood: "surprised", gaze: "left" } as const,
        { from: down, mood: "surprised", gaze: "down" } as const,
      ]),
      { from: NINE.toBox, mood: "surprised" },
      { from: NINE.sinks, mood: "worried" },
      { from: NINE.reads[0], mood: "worried", gaze: "down-left" },
      { from: NINE.reads[1], mood: "worried" },
    ],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  camera: [
    { at: 0, until: 0, view: OVER_IT },
    { at: 0, until: NINE.toBox, view: { ...OVER_IT, zoom: 3.06 } },
    cut(NINE.toBox, { ...BOX_ONLY, zoom: 8.2 }),
    { at: NINE.toBox, until: NINE.all, view: BOX_ONLY },
    cut(NINE.all, TWO_PAIRS),
    cut(NINE.mossloths, THIRD_PAIR),
    cut(NINE.toPyranda, NEAR_PYRANDA),
    {
      at: NINE.toPyranda,
      until: NINE.seconds,
      view: { ...NEAR_PYRANDA, zoom: 4.45 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "lone-bird", at: 0, for: NINE.seconds },
    { kind: "sleep-breath", at: 0, for: 3.6, loud: 0.3 },
    { kind: "startled", at: NINE.wakes + 0.02 },
    // Each head shakes in its own way; the slowest comes last.
    { kind: "shake-quick", at: NINE.shakes.voltkit.at },
    { kind: "shake-rattle", at: NINE.shakes.pyranda.at },
    { kind: "shake-creak", at: NINE.shakes.mossloth.at },
    // Pyranda's hop back, as it lands (nine-stage.ts, `HOPS`).
    { kind: "steps", at: NINE.wakes + 0.4, for: 0.1, loud: 0.6 },
  ],
  outdoors: [{ from: 0, to: NINE.seconds }],
  music: [],
};
