/** Episode 1, the end: a 10 at night, a 9 in the morning, and an eye. */
import type { SceneScript } from "../../engine/scene";

export const NINE = {
  /** Cuts: to the box in the dark; morning; the box again; all three. */
  toBox: 4.7,
  dark: 7.1,
  morning: 7.6,
  /** Voltkit opens its eyes. */
  wakes: 11.7,
  toNine: 13.7,
  looks: 16,
  pullsBack: 20.4,
  soaks: 24.6,
  opens: 25.3,
  arms: [27, 28.2, 28.32, 28.44, 28.56, 28.68, 28.8, 28.92],
  freeze: 30.1,
  asks: 30.4,
  part2: 32.2,
  seconds: 34.4,
} as const;

/** The box and its number: nobody's face is near enough to be cut. */
const BOX_ONLY = {
  from: { x: 1810, y: 852, zoom: 6.5 },
  to: { x: 1811, y: 846, zoom: 6.8 },
};
/** The two of them whole; the number stays just out of the picture. */
const PYRANDA_AND_VOLTKIT = { x: 1671.5, y: 638, zoom: 3.45 };

export const NIGHT_AND_NINE: SceneScript = {
  name: "ep1-night-and-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [NINE.toBox, NINE.morning, NINE.toNine, NINE.looks],
  lines: [
    {
      id: "volt-number",
      who: "pyranda",
      text: "Voltkit. Did you change the number?",
      at: 7.95,
      until: 11.5,
    },
    {
      id: "what-number-sleepy",
      who: "voltkit",
      text: "What number?",
      at: 12.05,
      until: 13.6,
    },
    {
      id: "counting",
      who: "pyranda",
      text: "It’s counting down.",
      at: 17.8,
      until: 20,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: NINE.wakes + 0.4, mood: "listening" },
      // It sees the 9, and it stops being funny.
      { from: NINE.looks, mood: "surprised" },
      { from: 17.7, mood: "worried" },
    ],
    pyranda: [
      { from: 0, mood: "normal" },
      { from: NINE.morning, mood: "worried" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { x: 1760, y: 566, zoom: 2.14 } },
    { at: 0, until: 4.7, view: { x: 1760, y: 570, zoom: 2.18 } },
    { at: NINE.toBox, until: NINE.toBox, view: BOX_ONLY.from },
    { at: NINE.toBox, until: 7.4, view: BOX_ONLY.to },
    {
      at: NINE.morning,
      until: NINE.morning,
      view: PYRANDA_AND_VOLTKIT,
    },
    {
      at: NINE.toNine,
      until: NINE.toNine,
      view: BOX_ONLY.from,
    },
    { at: NINE.toNine, until: 15.9, view: BOX_ONLY.to },
    {
      at: NINE.looks,
      until: NINE.looks,
      view: { x: 1760, y: 566, zoom: 2.18 },
    },
    { at: NINE.pullsBack, until: 26, view: { x: 1756, y: 486, zoom: 2.0 } },
  ],
  soundWords: [
    {
      text: "Did you see it?",
      from: NINE.asks,
      to: NINE.seconds,
      stays: true,
      y: 860,
      sound: { x: 540, size: 112, tilt: 0 },
    },
    {
      text: "PART 2 →",
      from: NINE.part2,
      to: NINE.seconds,
      stays: true,
      y: 1000,
      sound: { x: 540, size: 112, tilt: 0 },
    },
  ],
  sounds: [
    { kind: "crickets", at: 0, for: NINE.dark, loud: 0.8 },
    { kind: "fire", at: 0, for: NINE.dark, loud: 0.7 },
    { kind: "sleep-breath", at: 0.3, for: 6.4 },
    { kind: "birds", at: NINE.morning, for: 12.6, loud: 0.8 },
    { kind: "far-breath", at: 21.4, for: 8.4 },
    { kind: "ink", at: NINE.soaks },
    { kind: "eye-opens", at: NINE.opens },
    { kind: "arm-down", at: NINE.arms[0] },
    { kind: "arm-down", at: NINE.arms[1], loud: 0.7 },
    { kind: "arm-down", at: NINE.arms[4], loud: 0.7 },
    { kind: "arm-down", at: NINE.arms[7], loud: 0.9 },
  ],
  outdoors: [{ from: 0, to: NINE.seconds }],
  music: [
    { from: 0.85, to: NINE.dark, piece: "lullaby" },
    { from: NINE.asks + 0.2, to: NINE.seconds, piece: "tune-asks" },
  ],
};
