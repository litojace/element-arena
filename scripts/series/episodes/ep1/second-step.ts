/** Episode 1, the walk: a whole day, one step, and the night. */
import type { SceneScript } from "../../engine/scene";
import { BEND_VIEW, CAMP, MOSSLOTH_AT } from "./the-road";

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
  pushes: 4,
  dims: 4.8,
  black: 6.9,
  seconds: 7.6,
} as const;

/** Mossloth's feet and nothing of its face; then on with the one that is up. */
const ITS_FEET = { x: MOSSLOTH_AT.then + 13, y: 743.5, zoom: 13 } as const,
  ITS_FOOT = { ...ITS_FEET, x: MOSSLOTH_AT.then + 21 } as const;

export const SECOND_STEP: SceneScript = {
  name: "ep1-second-step",
  seconds: STEP.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  // Framed alike on both sides of the cut; by night they have come to the stump.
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
    { at: STEP.backs[0], until: STEP.backs[1], view: BEND_VIEW },
    {
      at: STEP.pushes,
      until: STEP.seconds,
      view: { x: CAMP.box.x - 52, y: 660, zoom: 2.22 },
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: STEP.night, loud: 0.9 },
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
  music: [{ from: 0.1, to: STEP.seconds, piece: "lullaby" }],
};
