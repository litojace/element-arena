import { dot, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { Kit, TailoredCostume } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { jointed, robotSleeve } from "../props/limbs";
import { CHROME, INK } from "../props/paint";
import { blade, engineBehind } from "./blade";
import { cab } from "./cab";
import { CLAY, CREAM, PAW } from "./cloth";
import { treads } from "./treads";

const { front, side } = ARM_POSES.wombolder;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(CLAY), { front, side, long: 0.62 }),
  CLAY,
  side,
);
/** The gear lever it drives itself with. */
const lever = (_: Kit, long: number) =>
  line(`M0 0V${-long + 6}`, INK, 7.4) +
  line(`M0 0V${-long + 6}`, CHROME.base, 4.4) +
  line(`M-1 -2V${-long + 8}`, "#ffffff", 1.1) +
  dot(0, -long, 7.8, 7.8, INK) +
  dot(0, -long, 6.2, 6.2, CREAM.base) +
  dot(-1.8, -long - 2, 2, 1.7, "#ffffff");
const inGear = stickInPaw(
  "gear-lever",
  PAW,
  {
    down: {
      foot: [62.5, 158],
      top: [48.5, 118],
      at: [58.5, 146],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [71.1, 154.8],
      top: [45, 121.7],
      at: [63, 144.6],
      wrist: [70.8, 134],
    },
  },
  lever,
);

/**
 * Wombolder "Bulldozer": the bulldozer itself, a cab for a hat, the blade
 * across its chest and a crawler track on each foot.
 */
export const WOMBOLDER: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...treads(dir),
      ...holding(sleeves(view), inGear(view)),
      body: {
        over: (k) =>
          robotBody(k, dir, { paint: CLAY, hips: CREAM, cut: CRATE }) +
          blade(k, dir),
      },
      // An engine where its boulder was.
      wings: { keep: "", over: (k) => engineBehind(k, dir) },
      head: { over: (k) => cab(k, dir) },
      flame: { keep: "" },
    };
  },
};
