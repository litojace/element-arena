import { line, smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import type { Fabric } from "../../fabric";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
import { sleevesPawOut } from "../../paw-out";
import type { SleeveCut } from "../../sleeve";

interface Poses {
  front: SleevedArm;
  left?: SleevedArm;
  side: SleevedArm;
  far?: SleevedArm;
}
/** Both sleeves on the champion's own resting arms, ending at `long` (0 to 1). */
export const sleevesOf = (
  id: Exclude<keyof typeof ARM_POSES, "astrabun">,
  cut: SleeveCut,
  long = 0.72,
) => {
  const { front, left, side, far }: Poses = ARM_POSES[id];
  return pairOfSleeves(cut, {
    front: endingAt(front, long),
    ...(left && { left: endingAt(left, long) }),
    near: endingAt(side, long),
    ...(far && { far: endingAt(far, long) }),
  });
};
/** The same, with the paw that never casts held out (paw-out.ts). */
export const sleevesHolding = (
  id: Exclude<keyof typeof ARM_POSES, "astrabun">,
  cut: SleeveCut,
  long = 0.72,
) => {
  const { front, side }: Poses = ARM_POSES[id];
  return sleevesPawOut(cut, { front, side, long });
};
/** A panel let into a garment, between two lines down it. */
export const panel = (
  on: Drape,
  [u0, u1]: readonly [number, number],
  [v0, v1]: readonly [number, number],
) =>
  `${smooth(on.down(u0, v0, v1), false)}${smooth(on.down(u1, v0, v1).reverse(), false).replace("M", "L")}Z`;
/** A stripe sewn round a garment: its shade, its color, the light on it. */
export const stripe = (
  d: string,
  { base, light, deep }: Fabric,
  wide: number,
) =>
  line(d, deep, wide + 1.8) +
  line(d, base, wide) +
  line(d, light, wide * 0.26, 0.9);
/** Where a view shows the wearer's sides, as `u` round the body. */
export const FLANKS: Record<
  RedesignView,
  readonly (readonly [number, number])[]
> = {
  down: [
    [-1, -0.64],
    [0.64, 1],
  ],
  up: [
    [-1, -0.64],
    [0.64, 1],
  ],
  left: [[0.16, 0.7]],
};
