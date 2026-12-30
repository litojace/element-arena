/** Where the two stand at the box they push, and how far one shove takes it. */
import { BENCH, BOX, onBench } from "../kitchen-map";

/** From the middle of the box to its hips, in units. */
export const CINDRAKE_BEHIND = BOX.wide / 2 + 0.165,
  VOLTKIT_BEFORE = BOX.wide / 2 + 0.192;
/** How far the box goes with one shove, in units: as far as a planted foot
 *  goes back under its body. */
export const ONE_SHOVE = 0.118;
/** From its hips to its stretched heel, in units. */
const HEEL_BEHIND = 0.15;
/** Where the flour is pushed up behind it. */
export const heelOf = (box: number) =>
  onBench(box - VOLTKIT_BEFORE - HEEL_BEHIND, BENCH.lane + 0.03);
