import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onStick } from "../held-out";
import { dragonPaddle } from "../props/dragon-paddle";
import { INK, PAW } from "./cloth";

/** No sleeve: the bare arm itself, bent to hold the paddle. */
const { front, side } = ARM_POSES.tidefin;
const bareArm = sleevesPawOut(
  {
    fabric: fabric("cotton", PAW.mid, { light: PAW.lit, deep: PAW.deep }),
    ink: INK,
    ease: [0.4, 0.2, 0],
    crush: 0.3,
    bow: 1,
  },
  { front, side, long: 0.6 },
);
const HELD = {
  down: {
    top: [33.5, 110.9],
    foot: [70.5, 158.9],
    paw: [60.5, 145.9],
    wrist: [67.5, 133.9],
  },
  left: {
    top: [37.4, 112.6],
    foot: [73.4, 156.6],
    paw: [63.8, 144.6],
    wrist: [69.8, 135],
  },
} as const;
export const arms = (view: TailorView): TailoredLayers => {
  const { armsDir } = view;
  // Its arms are drawn from behind as from the front (TailorView.armsDir).
  const { armL } = bareArm({ ...view, dir: armsDir });
  return holding(
    { armL },
    onStick(view, HELD, PAW, (k, { top, foot }) =>
      slungProp("paddle", dragonPaddle(k, { top, foot, ink: INK })),
    ),
  );
};
