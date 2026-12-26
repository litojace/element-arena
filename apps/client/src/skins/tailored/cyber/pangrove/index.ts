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
  { ...PAW, size: 1.1 },
  {
    down: { foot: [57, 164], top: [33, 112], at: [51, 151], wrist: [62, 137] },
    left: {
      foot: [61, 164],
      top: [25, 123],
      at: [51.6, 152],
      wrist: [66, 138],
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
