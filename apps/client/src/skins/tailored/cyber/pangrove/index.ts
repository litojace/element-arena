import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { GREEN, PAW } from "./cloth";
import { paddle } from "./paddle";
import { rollerBody } from "./roller";
import { backScales, scaleHelmet } from "./scales";

const { front, side } = ARM_POSES.pangrove;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(GREEN), { front, side, long: 0.62 }),
  GREEN,
  side,
);
const waved = stickInPaw(
  "paddle",
  PAW,
  {
    down: {
      foot: [66.3, 158],
      top: [35.2, 109.9],
      at: [58.5, 146],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [74.4, 154.1],
      top: [26.6, 127.8],
      at: [61.5, 146],
      wrist: [70.8, 134],
    },
  },
  paddle,
);

/**
 * Pangrove "Scale Roller": a small road roller, plated in tin scales, that
 * waves everybody past with a paw print.
 */
export const PANGROVE: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, GREEN),
      ...holding(sleeves(view), waved(view)),
      body: { over: (k) => rollerBody(k, dir) },
      // Tin scales where its leaves were.
      wings: { keep: "", over: () => backScales(dir) },
      head: { over: (k) => scaleHelmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
