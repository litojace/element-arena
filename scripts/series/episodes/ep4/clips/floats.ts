/** Glacelle has no feet: it hangs over the ice and never quite stands still. */
import type { Place } from "../../ep2/kitchen/lens";

const BOBS = { far: 0.014, pace: 2.1 } as const;
/** `at`, as high as it floats at `t`. */
export const floating = (at: Place, t: number): Place => ({
  ...{ ...at, up: at.up + BOBS.far * Math.sin(t * BOBS.pace) },
});
