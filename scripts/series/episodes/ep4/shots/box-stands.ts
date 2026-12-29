/** The box where nobody has a paw on it, its loose rope with it. */
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { SPARED } from "../../ep3/cast/roof-actors";
import type { StandingBox } from "../../ep3/cast/standing-box";
import { ropeAtRest } from "../props/rope-end";

/** The rope's end lies a little nearer to us than the box: lower in the
 *  picture, in units, and its mirror hangs from there. */
const ROPE_LIES = -0.06;
export const boxStands = (
  at: StandingBox,
): { box: StandingBox; things: Thing[] } => ({
  box: { ...at, spared: SPARED },
  things: [
    (lens) => [
      upright(lens, ropeAtRest(), {
        at,
        layer: 1,
        foot: ROPE_LIES,
        spared: SPARED,
      }),
    ],
  ],
});
