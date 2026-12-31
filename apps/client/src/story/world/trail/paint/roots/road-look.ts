/** The way under the ground: earth many feet have pressed, paler down its
 *  middle; over the paved floor, its slabs' own stone worn smooth. */
import {
  clamp01,
  fbm,
  mix,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { bedded } from "../../../../comic/scenery/paint/roots-hall";
import type { RoadLook } from "../trail-road";
import { inUnits, litAt, outOn, standingAt } from "./place";

const PRESSED: RGB = mix(ROOTS.earth, ROOTS.earthLit, 0.55);

export const ROOTS_ROAD: RoadLook = {
  base: ROOTS.earth,
  shade: ROOTS.earthDeep,
  wear: 13,
  at(s, x, y) {
    const middle = clamp01(1 - Math.abs(s) * 0.95);
    const paved = clamp01((1 - outOn(x, y)) * 9);
    const steps = fbm(x / 15, y / 8, 1701, 4) - 0.5;
    const patch = fbm(x / 80, y / 22, 1703, 3) - 0.5;
    return litAt(
      mix(PRESSED, mix(ROOTS.sand, ROOTS.earth, 0.3), paved * 0.6),
      mix(ROOTS.barkLit, ROOTS.earthLit, 0.4),
      ROOTS.earthDeep,
      Math.max(
        -1,
        Math.min(1, middle * 0.34 - 0.12 + steps * 0.75 + patch * 0.5),
      ),
      x,
      y,
    );
  },
  litter: (c, x, y, size, seed) =>
    standingAt(c, x, y, (own, px, py) =>
      bedded(own, px, py, inUnits(size), seed, false),
    ),
};
