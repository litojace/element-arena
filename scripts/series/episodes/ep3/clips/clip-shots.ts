/** The numbers of the film's shots that are clips with somebody in them, in the
 *  film's order. */
import { CUT_SHOTS, filmedAs } from "../plan/cut";

export const CLIP_SHOTS: readonly number[] = CUT_SHOTS.map(({ name }) =>
  filmedAs(name),
)
  .filter((name) => /^\d+(\.\d+)?$/.test(name))
  .map(Number);
