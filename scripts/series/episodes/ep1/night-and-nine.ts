/** Episode 1, the end: a 10 at night, a 9 in the morning, and an eye. */
import type { SceneScript } from "../../engine/scene";

export const NINE = {
  /** Cuts: to the box in the dark; morning; who wakes; the box; all three. */
  toBox: 4.7,
  dark: 7.1,
  morning: 7.6,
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

export const NIGHT_AND_NINE: SceneScript = {
  name: "ep1-night-and-nine",
  seconds: NINE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: [NINE.toBox, NINE.morning, NINE.wakes, NINE.toNine, NINE.looks],
  lines: [
    {
      id: "the-number",
      who: "pyranda",
      text: "Voltkit. Did you change the number?",
      at: 7.95,
      until: 11.5,
    },
    {
      id: "what-number",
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
  camera: [
    { at: 0, until: 0, view: { x: 1748, y: 566, zoom: 2.28 } },
    { at: 0, until: 4.7, view: { x: 1748, y: 574, zoom: 2.36 } },
    { at: NINE.toBox, until: NINE.toBox, view: { x: 1802, y: 700, zoom: 4.9 } },
    { at: NINE.toBox, until: 7.4, view: { x: 1802, y: 704, zoom: 5.3 } },
    {
      at: NINE.morning,
      until: NINE.morning,
      view: { x: 1660, y: 640, zoom: 5 },
    },
    { at: NINE.morning, until: 11.6, view: { x: 1660, y: 642, zoom: 5.25 } },
    { at: NINE.wakes, until: NINE.wakes, view: { x: 1710, y: 612, zoom: 4.8 } },
    {
      at: NINE.toNine,
      until: NINE.toNine,
      view: { x: 1802, y: 704, zoom: 5.1 },
    },
    { at: NINE.toNine, until: 15.9, view: { x: 1802, y: 706, zoom: 5.5 } },
    {
      at: NINE.looks,
      until: NINE.looks,
      view: { x: 1748, y: 572, zoom: 2.4 },
    },
    { at: NINE.pullsBack, until: 26, view: { x: 1748, y: 486, zoom: 2.0 } },
  ],
  soundWords: [
    {
      text: "Did you see it?",
      from: NINE.asks,
      to: NINE.seconds + 1,
      y: 860,
      sound: { x: 540, size: 112, tilt: 0 },
    },
    {
      text: "PART 2 →",
      from: NINE.part2,
      to: NINE.seconds + 1,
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
    { from: 0.2, to: 6.9, piece: "lullaby" },
    { from: NINE.asks + 0.2, to: NINE.seconds, piece: "tune-asks" },
  ],
};
