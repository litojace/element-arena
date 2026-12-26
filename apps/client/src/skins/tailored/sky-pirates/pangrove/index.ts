import { group } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { hungInPaw } from "../kit/hung-in-paw";
import { CANVAS, INK, LINEN, PAW, SCARF } from "./cloth";
import { headscarf } from "./headscarf";
import { shipsBell } from "./ships-bell";
import { waistcoat } from "./waistcoat";

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: LINEN,
    ink: INK,
    ease: [2.8, 4, 4.4],
    cuff: { fabric: LINEN, share: 0.16, line: SCARF.base },
    crush: 0.8,
  },
  { front, side, long: 0.62 },
);
const held = hungInPaw(
  "ships-bell",
  PAW,
  {
    down: { at: [57.5, 135.9], wrist: [68.5, 128.9] },
    left: { at: [60.8, 137], wrist: [71.8, 127] },
  },
  (k) => group(shipsBell(k), "scale(.94)"),
);

/**
 * Pangrove "Jungle Corsair": the ship's gardener, whose vines have the run of
 * the rigging; it rings the bell when the fruit is ripe.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CANVAS),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => waistcoat(k, dir) },
      head: { over: (k) => headscarf(k, dir) },
      flame: { keep: "" },
    };
  },
};
