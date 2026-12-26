import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onStick } from "../held-out";
import { stick } from "../props/bamboo-stick";
import { dragonPearl } from "../props/dragon-pearl";
import { GILT, GOLD, INK, PAW, RED } from "./cloth";

/** Sleeves bound at the wrist in red, so that nothing catches on the pole. */
const { front, side } = ARM_POSES.cindrake;
const sleeves = sleevesPawOut(
  {
    fabric: GOLD,
    ink: INK,
    ease: [2.6, 3.4, 2.6],
    cuff: { fabric: RED, share: 0.26, line: GILT },
    bow: 2.4,
  },
  { front, side, long: 0.66 },
);
const HELD = {
  down: {
    top: [35, 124],
    foot: [62, 167],
    paw: [54.6, 152],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    top: [30, 133],
    foot: [64, 167],
    paw: [52.6, 155],
    wrist: [64, 140],
    back: 1,
  },
} as const;
const pearl = ({ armsDir }: TailorView): TailoredLayers =>
  onStick(armsDir, HELD, PAW, (k, { top, foot }) =>
    slungProp(
      "pearl",
      stick(top, foot, { ink: INK, wide: 3.4, tones: ["#c8372a", "#ff9c78"] }) +
        dragonPearl(k, { at: [top[0], top[1] - 9], r: 11.4, ink: INK }),
    ),
  );
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), pearl(view));
