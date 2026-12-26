import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onOpenPalm } from "../../open-palm";
import { cujuBall } from "../props/cuju-ball";
import { BLACK, GOLD, INK, MAGENTA, PAW } from "./cloth";

/** The coat's sleeves, bound at the wrist for play; the ball on one palm. */
const { front, side } = ARM_POSES.wombolder;
const sleeves = sleevesPawOut(
  {
    fabric: MAGENTA,
    ink: INK,
    ease: [3, 4, 3.4],
    cuff: { fabric: BLACK, share: 0.24, line: GOLD.base },
    bow: 2.6,
  },
  { front, side, long: 0.62 },
);
const HELD = {
  down: { palm: [56.1, 146.4], wrist: [67.5, 135.9] },
  left: { palm: [55.8, 147.3], wrist: [69.8, 136] },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onOpenPalm(view, HELD, { fur: PAW }, (k, [x, y]) =>
      slungProp(
        "cuju",
        cujuBall(k, { at: [x, y - 10.4], size: 1.2, ink: INK }),
      ),
    ),
  );
