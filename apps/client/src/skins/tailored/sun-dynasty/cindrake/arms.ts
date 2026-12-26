import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sideOf } from "../../hua-yun/middle-jacket";
import { onStick } from "../../hua-yun/held-out";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { GILT } from "../metal";
import { featherFan } from "../props/feather-fan";
import { FLAME_FEATHER, INK, PAW, ROBE } from "./cloth";

/** The robe's wide sleeves to the wrist, bound in gold. */
const { front, side } = ARM_POSES.cindrake;
const sleeves = sleevesPawOut(
  {
    fabric: ROBE,
    ink: INK,
    ease: [2.6, 4.2, 6],
    cuff: { fabric: GILT, share: 0.2 },
    bow: 3,
    crush: 0.55,
  },
  { front, side, long: 0.62 },
);
/** The handle, from the feather's socket down past the paw. */
const HELD = {
  down: {
    top: [42, 126],
    foot: [62, 165],
    paw: [54, 150],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    top: [35, 131],
    foot: [63, 164],
    paw: [54, 152.4],
    wrist: [64, 140],
    back: 1,
  },
} as const;
/** How the feather goes on from there; in profile clear of the muzzle. */
const FEATHER = {
  front: [
    [-5, -13],
    [-7, -25],
    [-3, -35],
  ],
  side: [
    [-9, -9],
    [-15, -20],
    [-14, -32],
  ],
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onStick(view.armsDir, HELD, PAW, (k, { top: [x, y], foot }) => {
      const way = x < 100 ? 1 : -1,
        side = sideOf(view.armsDir);
      return slungProp(
        "feather-fan",
        featherFan(k, {
          foot,
          neck: [x, y],
          tip: FEATHER[side].map(([dx, dy]) => [x + dx * way, y + dy]),
          tones: FLAME_FEATHER,
          ink: INK,
        }),
      );
    }),
  );
