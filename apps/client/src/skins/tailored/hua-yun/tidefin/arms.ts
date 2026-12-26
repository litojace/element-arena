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
    top: [27, 116],
    foot: [64, 164],
    paw: [54, 151],
    wrist: [61, 139],
    back: 1,
  },
  left: {
    top: [28, 122],
    foot: [64, 166],
    paw: [54.4, 154],
    wrist: [64, 140],
    back: 1,
  },
} as const;
export const arms = (view: TailorView): TailoredLayers => {
  const { armsDir } = view;
  // Its arms are drawn from behind as from the front (TailorView.armsDir).
  const { armL } = bareArm({ ...view, dir: armsDir });
  return holding(
    { armL },
    onStick(armsDir, HELD, PAW, (k, { top, foot }) =>
      slungProp("paddle", dragonPaddle(k, { top, foot, ink: INK })),
    ),
  );
};
