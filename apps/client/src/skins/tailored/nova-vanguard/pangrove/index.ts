import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { buckler } from "./buckler";
import { BARK, INK, MOSS, SAP } from "./cloth";
import { leafCollar, leafJacket } from "./jacket";
import { leafHelm } from "./leaf-hood";

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: MOSS,
    ink: INK,
    ease: [2.8, 3.4, 3.4],
    cuff: { fabric: BARK, share: 0.2, line: SAP },
    crush: 0.7,
  },
  { front, side, long: 0.62 },
);

/**
 * Pangrove "Briar Bastion": the crew's living wall, in a quilted jacket tiled
 * with leaves and a helm its own sprout grows through.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, MOSS),
      ...holding(sleeves(view), buckler(view)),
      body: { over: (k) => leafJacket(k, dir) + leafCollar(dir) },
      head: { over: (k) => leafHelm(k, dir) },
    };
  },
};
