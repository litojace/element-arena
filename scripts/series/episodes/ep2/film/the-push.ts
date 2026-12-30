/** Where the push has the box, in every shot of it: its shoves, one after the
 *  other. Times only; how the two look at it: motions/pushing.ts. */
import { bump, clamp, ease } from "../../../engine/time";
import { ONE_SHOVE } from "../cast/push-places";
import {
  ALONE as SHOVES_ALONE,
  LIGHT as LIGHT_SHOVES,
} from "../shots/push-marks";
import { PUSHED } from "../shots/pushed";
import type { Moment } from "./moment";

/** Shoves one after the other: from when, one every so many seconds, so many,
 *  and how far each takes the box, 1 if it says nothing. */
export interface Shoves {
  from: number;
  every: number;
  count: number;
  far?: number;
}
/** The first part of each is the push; then it takes another hold. */
export const PUSHING = 0.55;
/** How many it has made at `t`, and what there is of the next. */
export function shovesAt(t: number, { from, every, count }: Shoves) {
  const own = clamp((t - from) / every, 0, count),
    whole = Math.min(Math.floor(own), count);
  return whole + ease(own - whole, 0, PUSHING);
}
/** How hard it pushes just now, 0 to 1. */
export const heaves = (t: number, { from, every, count }: Shoves) => {
  const own = (t - from) / every;
  return own < 0 || own >= count ? 0 : bump(own % 1, 0, PUSHING);
};

/** Shot 1: shove by shove to the fire. */
export const INTO_THE_FIRE: Shoves = { from: -0.12, every: 0.62, count: 4 };
export const toTheFire = (t: number) =>
  PUSHED[33] + ONE_SHOVE * (INTO_THE_FIRE.count - shovesAt(t, INTO_THE_FIRE));

/** Shot 30: hardly landed, it pushes, quick and light: nobody holds against it. */
export const ALONE: Shoves = { from: 0.52, every: 0.27, count: SHOVES_ALONE };
export const aloneAt = (t: number) =>
  PUSHED[27] - ONE_SHOVE * shovesAt(t, ALONE);

/** Shot 31: two more light shoves; then Voltkit is there, and the box hardly
 *  moves. After one look at the lid it goes again. */
export const LIGHT: Shoves = { from: 0, every: 0.27, count: LIGHT_SHOVES },
  HELD: Shoves = { from: 0.72, every: 0.5, count: 2, far: 0.22 };
/** Seconds after "Stop the box!" begins: its eye opens, it has seen enough, and
 *  it pushes. */
export const HEARS = { opens: 0.12, shuts: 0.8, pushes: 0.86 } as const;
export const AFTER_30 = aloneAt(99);
export const stopsAt = (m: Moment) => m.says(2);
export const harder = (m: Moment): Shoves => ({
  ...{ from: stopsAt(m) + HEARS.pushes, every: 0.24, count: 4 },
});
/** Its feet slip back on the flour, a step each, while the box is held. */
export const slips = (m: Moment): Shoves => ({
  ...{ from: 0.86, every: 0.25 },
  count: Math.floor((stopsAt(m) + 0.15 - 0.86) / 0.25),
});
export const allOf = (t: number, shoves: readonly Shoves[]) =>
  shoves.reduce((sum, it) => sum + (it.far ?? 1) * shovesAt(t, it), 0);
export const againstAt = (m: Moment, t = m.t) =>
  allOf(t, [LIGHT, HELD, harder(m)]);
export const boxAgainst = (m: Moment, t = m.t) =>
  AFTER_30 - ONE_SHOVE * againstAt(m, t);

export const heavesAny = (m: Moment) =>
  [LIGHT, HELD, harder(m)].some((it) => heaves(m.t, it) > 0);

/** Shot 33: Voltkit's heels meet the bench's end and the box stops. */
export const HEELS_HIT = 0.1;
export const lastBitAt = (t: number) =>
  PUSHED[33] + 0.09 * (1 - clamp(t / HEELS_HIT));

/** Where the box is in the shots that move it: for the check of its track. */
export const BOX_AT: Readonly<Record<number, (m: Moment) => number>> = {
  ...{ 1: ({ t }) => toTheFire(t), 30: ({ t }) => aloneAt(t) },
  ...{ 31: (m) => boxAgainst(m), 33: ({ t }) => lastBitAt(t) },
  36: () => PUSHED[33],
};
