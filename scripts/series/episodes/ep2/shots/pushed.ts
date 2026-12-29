/** How far the box has come, shot by shot, and where the nut meets it. */
import { BENCH, OVEN } from "../kitchen-map";
import type { Place } from "../kitchen/lens";

/** The middle of the box on the bench. */
export const PUSHED = { 27: -0.21, 31: -1.2, 33: OVEN.face + 0.86 } as const;
/** In the oven's mouth, between Voltkit's ears. */
export const NUT_GOES_OFF: Place = {
  ...{ x: OVEN.face + 0.02, y: 1.2, up: BENCH.tall + 0.84 },
};
