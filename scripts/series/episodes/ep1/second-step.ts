/** Episode 1, the walk: a whole day, one step, and the night. */
import type { SceneScript } from "../../engine/scene";
import { cut } from "../../engine/camera";
import { BEND_VIEW, BOX_ALONE, BRIDGE_VIEW, MOSSLOTH_AT } from "./the-road";

export const STEP = {
  /** In on one foot: it comes up, and hangs. */
  lifts: 0.25,
  /** Until here it hangs. */
  hangs: 1.25,
  /** The picture goes back from it to all three while it comes down. */
  backs: [1.15, 2.05],
  /** All three feet are down: that was today. */
  down: 2,
  praises: 2.05,
  night: 3.6,
  /** In on the box, until nothing else is there; and the flame sinks. */
  pushes: [4.1, 6],
  dims: 5.8,
  black: 6.9,
  seconds: 7.6,
} as const;

/** Mossloth's feet and a little of what stands on them, so that everybody knows
 *  what this is; then on with the one that is up. */
const ITS_FEET = { x: MOSSLOTH_AT.then + 13, y: 738, zoom: 9.5 } as const,
  ITS_FOOT = { ...ITS_FEET, x: MOSSLOTH_AT.then + 27 } as const;

export const SECOND_STEP: SceneScript = {
  name: "ep1-second-step",
  seconds: STEP.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  // By day in the open, on a bridge; by night they have come to the pines.
  cuts: [STEP.night],
  lines: [
    {
      id: "great-pace",
      who: "voltkit",
      text: "Great pace, team!",
      at: STEP.praises,
      until: STEP.night - 0.01,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "gentle" },
      { from: STEP.praises, mood: "happy" },
      { from: STEP.night, mood: "normal" },
    ],
    pyranda: [{ from: 0, mood: "gentle" }],
    mossloth: [
      { from: 0, mood: "determined" },
      { from: STEP.night, mood: "normal" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: ITS_FEET },
    { at: STEP.lifts, until: STEP.lifts + 0.7, view: ITS_FOOT },
    { at: STEP.backs[0], until: STEP.backs[1], view: BRIDGE_VIEW },
    cut(STEP.night, BEND_VIEW),
    { at: STEP.pushes[0], until: STEP.pushes[1], view: BOX_ALONE },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: STEP.night, loud: 0.9 },
    { kind: "brook", at: 0, for: STEP.night },
    { kind: "plank-step", at: STEP.down - 0.3 },
    {
      kind: "crickets",
      at: STEP.night,
      // One after another they stop, while the picture goes in to the box.
      for: STEP.black - 0.1 - STEP.night,
      loud: 0.8,
    },
    {
      kind: "fire",
      at: STEP.night,
      for: STEP.black - STEP.night,
      loud: 0.5,
    },
    { kind: "sleep-breath", at: STEP.night + 0.15, for: 3.4, loud: 0.45 },
    {
      kind: "trace-of-air",
      at: STEP.night,
      for: STEP.seconds - STEP.night,
    },
  ],
  outdoors: [{ from: 0, to: STEP.seconds }],
  music: [{ from: 0.1, to: STEP.seconds, piece: "lullaby" }],
};
