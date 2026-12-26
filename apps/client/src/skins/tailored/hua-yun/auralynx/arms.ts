import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onStick } from "../held-out";
import { foldingFan } from "../props/folding-fan";
import { BAMBOO, BLACK, GOLD, INK, PAW, RED, SILK } from "./cloth";

/** Wide silk sleeves, their cuffs turned back in black, and the fan. */
const { front, side } = ARM_POSES.auralynx;
const sleeves = sleevesPawOut(
  {
    fabric: SILK,
    ink: INK,
    ease: [2.8, 4.4, 6],
    cuff: { fabric: BLACK, share: 0.2 },
    bow: 3,
  },
  { front, side, long: 0.62 },
);
/** The paw closes on the sticks: `top` is the way the fan opens. */
const HELD = {
  down: {
    top: [40, 128],
    foot: [57, 156],
    paw: [54.8, 150.4],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    top: [40, 130],
    foot: [57, 158],
    paw: [54.8, 152.4],
    wrist: [64, 140],
    back: 1,
  },
} as const;
const fan = ({ armsDir }: TailorView): TailoredLayers =>
  onStick(armsDir, HELD, PAW, (k, { foot, back }) =>
    slungProp(
      "taiji-fan",
      foldingFan(k, {
        rivet: foot,
        reach: 34,
        ...(back > 0 ? { from: -184, to: -72 } : { from: -108, to: 4 }),
        silk: RED,
        edge: GOLD,
        stick: BAMBOO,
        ink: INK,
      }),
    ),
  );
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), fan(view));
