/** Episode 1, the walk: a whole day, one step, its sunset, and the night. */
import type { SceneScript } from "../../engine/scene";
import { cut } from "../../engine/camera";
import { ease } from "../../engine/time";
import {
  BEND_VIEW,
  BOX_ALONE,
  BRIDGE_ON,
  BRIDGE_VIEW,
  MOSSLOTH_AT,
} from "./the-road";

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
  /** It has been said. */
  said: 3.59,
  /** The sun goes down behind the hills, and they walk on. */
  dusk: [3.2, 5.2],
  night: 5.3,
  /** The night's own light comes up by here. */
  settles: 6,
  /** All three asleep, a while; then in on the box, until nothing else is
   *  there; and the flame sinks. */
  pushes: [6.7, 9.4],
  dims: 9.5,
  black: 10.35,
  seconds: 11,
} as const;

/** How they walk on: from when, how long until they are at their pace, and
 *  that pace, in steps a second. Each has its own. */
const WALKS_ON = {
  from: 3.3,
  gains: 0.7,
  pace: { voltkit: 0.72, pyranda: 0.75, mossloth: 0.66 },
} as const;
export type Walker = keyof typeof WALKS_ON.pace;
/** Once the foot is down they roll on over it, slowly: so far, of a step. Any
 *  further and the one behind would leave the ground. */
export const ROLLS = 0.2;
/** What each has walked since that foot came down, in steps. */
export function walkedOn(who: Walker, t: number) {
  const { from, gains, pace } = WALKS_ON,
    since = Math.max(0, t - from),
    lasts = Math.max(0, since - gains);
  return (
    ROLLS * ease(t, STEP.down - 0.05, 3.9) +
    pace[who] * ((since - lasts) ** 2 / (2 * gains) + lasts)
  );
}
/** When each comes down on its next foot. */
function nextDown(who: Walker) {
  let t: number = WALKS_ON.from;
  while (walkedOn(who, t) < 1) t += 0.01;
  return t;
}

/** Mossloth's feet and a little of what stands on them, so that everybody knows
 *  what this is; then on with the one that is up. */
const ITS_FEET = { x: MOSSLOTH_AT.then + 13, y: 738, zoom: 9.5 } as const,
  ITS_FOOT = { ...ITS_FEET, x: MOSSLOTH_AT.then + 27 } as const;

/** The first of them sings while the last light goes. */
const CRICKETS = STEP.dusk[1] - 0.7;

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
      until: STEP.said,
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
    { at: STEP.dusk[0], until: STEP.night + 0.5, view: BRIDGE_ON },
    cut(STEP.night, BEND_VIEW),
    { at: STEP.pushes[0], until: STEP.pushes[1], view: BOX_ALONE },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: STEP.dusk[1] - 0.6, loud: 0.9 },
    { kind: "brook", at: 0, for: STEP.night },
    { kind: "plank-step", at: STEP.down - 0.3 },
    ...(["pyranda", "voltkit", "mossloth"] as const).map((who) => ({
      ...{ kind: "plank-step", at: nextDown(who) - 0.05 },
      loud: 0.55,
    })),
    {
      kind: "crickets",
      at: CRICKETS,
      // One after another they stop, while the picture goes in to the box.
      for: STEP.black - 0.1 - CRICKETS,
      loud: 0.8,
    },
    {
      kind: "fire",
      at: STEP.night,
      for: STEP.black - STEP.night,
      loud: 0.5,
    },
    { kind: "sleep-breath", at: STEP.night + 0.15, for: 4.6, loud: 0.45 },
    {
      kind: "trace-of-air",
      at: STEP.night,
      for: STEP.seconds - STEP.night,
    },
  ],
  outdoors: [{ from: 0, to: STEP.seconds }],
  music: [{ from: 0.1, to: STEP.seconds, piece: "lullaby" }],
};
