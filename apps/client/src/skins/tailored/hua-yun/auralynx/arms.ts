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
    top: [46.5, 122.9],
    foot: [63.5, 150.9],
    paw: [61.3, 145.3],
    wrist: [67.5, 134.9],
  },
  left: {
    top: [46.6, 124.1],
    foot: [63.6, 152.1],
    paw: [61.3, 146.5],
    wrist: [69.8, 135],
  },
} as const;
/** Its outer sticks lie over the wrist. */
const fan = (view: TailorView): TailoredLayers =>
  onStick(
    view,
    HELD,
    PAW,
    (k, { foot }) =>
      slungProp(
        "taiji-fan",
        foldingFan(k, {
          rivet: foot,
          reach: 34,
          ...(view.armsDir !== "up"
            ? { from: -184, to: -72 }
            : { from: -108, to: 4 }),
          silk: RED,
          edge: GOLD,
          stick: BAMBOO,
          ink: INK,
        }),
      ),
    true,
  );
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), fan(view));
