import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onOpenPalm } from "../open-palm";
import { embroideredBall } from "../props/embroidered-ball";
import { GILT, INK, PAW, RED } from "./cloth";

/** Straight sleeves with red cuffs; the silk ball on one palm. */
const { front, side } = ARM_POSES.coilemur;
const sleeves = sleevesPawOut(
  {
    fabric: GILT,
    ink: INK,
    ease: [2.6, 3.6, 4.6],
    cuff: { fabric: RED, share: 0.2, line: "#fff1b8" },
    bow: 3,
  },
  { front, side, long: 0.66 },
);
const HELD = {
  down: { palm: [48, 152], wrist: [61, 141], from: 1 },
  left: { palm: [48, 153], wrist: [64, 141], from: 1 },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onOpenPalm(view.armsDir, HELD, PAW, (k, at) =>
      slungProp(
        "embroidered-ball",
        embroideredBall(k, at, { ink: INK, r: 13 }),
      ),
    ),
  );
