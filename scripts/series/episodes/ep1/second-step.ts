/** Episode 1, the walk: a whole day, one step, and the night. */
import type { SceneScript } from "../../engine/scene";
import { BEND_VIEW, CAMP } from "./the-road";

export const STEP = {
  looksDown: 0.35,
  looksAhead: 1,
  shudders: 1.55,
  lifts: 2.2,
  /** All three feet are down: that was today. */
  down: 3.8,
  praises: 3.8,
  night: 5.4,
  pushes: 5.8,
  dims: 6.6,
  black: 8.7,
  seconds: 9.4,
} as const;

export const SECOND_STEP: SceneScript = {
  name: "ep1-second-step",
  seconds: STEP.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  // The same picture on both sides of the cut: only the hour changes.
  cuts: [STEP.night],
  lines: [
    {
      id: "great-pace",
      who: "voltkit",
      text: "Great pace, team!",
      at: STEP.praises,
      until: STEP.night - 0.03,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "sad", gaze: "down" },
      { from: STEP.looksAhead, mood: "worried" },
      { from: STEP.shudders + 0.75, mood: "gentle" },
      { from: STEP.night, mood: "normal" },
    ],
    pyranda: [
      { from: 0, mood: "normal" },
      { from: STEP.looksAhead + 0.2, mood: "gentle" },
    ],
    mossloth: [
      { from: 0, mood: "normal" },
      { from: STEP.lifts - 0.2, mood: "determined" },
      { from: STEP.night, mood: "normal" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: BEND_VIEW },
    {
      at: STEP.pushes,
      until: STEP.seconds,
      view: { x: CAMP.box.x - 52, y: 660, zoom: 2.22 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: STEP.night, loud: 0.45 },
    { kind: "slow-step", at: STEP.down - 0.3 },
    {
      kind: "crickets",
      at: STEP.night,
      for: STEP.seconds - STEP.night,
      loud: 0.8,
    },
    {
      kind: "wind",
      at: STEP.night,
      for: STEP.seconds - STEP.night,
      loud: 0.6,
    },
    {
      kind: "fire",
      at: STEP.night,
      for: STEP.black - STEP.night,
      loud: 0.5,
    },
    { kind: "sleep-breath", at: STEP.night + 0.15, for: 3.4 },
  ],
  outdoors: [{ from: 0, to: STEP.seconds }],
  music: [{ from: 0.4, to: STEP.seconds, piece: "lullaby" }],
};
