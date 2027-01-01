/** How far the box has come, shot by shot, and where the nut meets it. */
import { mix } from "../../../engine/time";
import { BENCH, OVEN } from "../kitchen-map";
import type { Place } from "../kitchen/lens";

/** The middle of the box on the bench. */
export const PUSHED = { 27: -0.21, 31: -1.2, 33: OVEN.face + 0.9 } as const;
/** In the fire, behind Voltkit's head: there the nut goes off. */
export const NUT_GOES_OFF: Place = {
  ...{ x: OVEN.face - 0.35, y: 0.95, up: BENCH.tall + 0.5 },
};
/** And here all of it rolls out: the middle of the oven's mouth. */
export const MOUTH: Place = {
  ...{ x: OVEN.face + 0.04, y: 1.24, up: BENCH.tall + 0.42 },
};
const LOBBED = { from: { x: 1.6, y: 3.9, up: 2.1 }, high: 0.62 } as const;
/** Over everybody's heads into the fire, `k` from 0 to 1: it never stops. */
export const nutOverThem = (k: number): Place => ({
  x: mix(LOBBED.from.x, NUT_GOES_OFF.x, k),
  y: mix(LOBBED.from.y, NUT_GOES_OFF.y, k),
  up:
    mix(LOBBED.from.up, NUT_GOES_OFF.up, k) +
    LOBBED.high * Math.sin(Math.PI * k),
});
/** Seconds from the start of 36; it goes off just after the cut to 37. */
export const NUT_FLIES = 1.16;
/** The nut on its way, `t` seconds after the start of 36. */
export const lobbedNut = (t: number) =>
  [
    nutOverThem(t / NUT_FLIES),
    {
      t,
      flies: {
        was: (ago: number) => nutOverThem((t - ago) / NUT_FLIES),
        since: 1,
        overThem: true,
      },
      rolls: -420 * t,
    },
  ] as const;
