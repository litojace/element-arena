/** How Voltkit goes up each flight of 2b, step by step, and turns to us at the
 *  top: the numbers alone, nothing drawn. In cm about the middle of the window's
 *  foot. */
import { bump, clamp, ease, mix } from "../../../engine/time";
import {
  BREATHS,
  LANDINGS_AT,
  STAIR_STEPS,
  TURNS_TO_US,
} from "../plan/moments";
import { STAIR } from "./stairs-inside";

export const TOP = LANDINGS_AT.length - 1;
/** Which way the `k`th flight goes up, and whether it ends in its window. */
export const goesTo = (k: number): { way: 1 | -1; lands: boolean } => ({
  ...{ way: k % 2 ? 1 : -1, lands: k === TOP },
});
/** Its feet are so far under the window's foot in the window's middle, by
 *  landing. */
const UNDER = [36, 36, 28] as const;
/** Across the window as it goes: where it comes in, and how far it gets. */
const GOES = { from: -92, to: 86, stands: 2 } as const;
/** How far it sinks into a heavy step, deeper each floor, and how long, and how far it lifts itself
 *  on the way to the next. */
const SINKS = { deep: [3, 4, 5.2], long: 0.24 } as const,
  LIFTS = 4;
/** So long a step takes it up. */
const STEP = { before: 0.2, after: 0.05 } as const;

export interface OnTheWay {
  x: number;
  up: number;
  /** One foot after the other, from -1 to 1. */
  swing: number;
  /** How far it has sunk into a step just now, 0 to 1. */
  sinks: number;
}
export function onTheFlight(t: number, k: number): OnTheWay {
  const steps = STAIR_STEPS[k],
    { way, lands } = goesTo(k),
    sum = (of: (at: number) => number) =>
      steps.reduce((all, at) => all + of(at), 0),
    climbed =
      sum((at) => ease(t, at - STEP.before, at + STEP.after)) / steps.length,
    // Between two steps it is still on its way: never quite at a stand.
    flows = lands
      ? climbed
      : clamp((t - LANDINGS_AT[k]) / (LANDINGS_AT[1] - LANDINGS_AT[0])),
    ahead = mix(
      GOES.from,
      lands ? GOES.stands : GOES.to,
      mix(climbed, flows, 0.45),
    ),
    sinks = sum((at) => bump(t, at - 0.02, at - 0.02 + SINKS.long)),
    lifts = sum((at) => bump(t, at - STEP.before, at));
  return {
    x: way * ahead,
    up:
      -UNDER[k] +
      (ahead * STAIR.rise) / STAIR.deep +
      LIFTS * lifts -
      SINKS.deep[k] * sinks,
    swing: Math.cos(Math.PI * climbed * steps.length),
    sinks,
  };
}
/** How far it has turned to the window, 0 to 1. */
export const turnedToUs = (t: number, k: number) =>
  k === TOP ? ease(t, TURNS_TO_US.from, TURNS_TO_US.until) : 0;
/** How full of air it is, 0 to 1, and how hard it blows it out just now. */
export function breathing(t: number) {
  return BREATHS.reduce(
    (all, it) => ({
      full:
        all.full + ease(t, it.in, it.from) * (1 - ease(t, it.from, it.until)),
      blows: all.blows + bump(t, it.from - 0.04, it.until),
    }),
    { full: 0, blows: 0 },
  );
}
/** How low its shoulders hang once it has let go, 0 to 1. */
export const slumped = (t: number) =>
  // (The shoulders sink a little before it, and then all the way.)
  0.35 * ease(t, TURNS_TO_US.until - 0.05, BREATHS[0].in + 0.16) +
  0.65 * ease(t, BREATHS[0].from, BREATHS[0].until);
