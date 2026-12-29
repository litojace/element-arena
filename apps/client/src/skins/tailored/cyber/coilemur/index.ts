import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { electricianBody, TAIL_PLATE } from "./body";
import { PAW, STEEL, YELLOW } from "./cloth";
import { coilCap } from "./coil-cap";
import { bigPlug } from "./plug";

const { front, side } = ARM_POSES.coilemur;
/** They end above the coils it wears on its arms. */
const sleeves = jointed(
  sleevesPawOut(robotSleeve(STEEL, { trim: YELLOW.base }), {
    front,
    side,
    long: 0.46,
  }),
  STEEL,
  side,
);
const plug = stickInPaw(
  "plug",
  PAW,
  {
    down: {
      foot: [66.5, 156.5],
      top: [45.5, 116.5],
      at: [60.5, 146.5],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [71.7, 153.5],
      top: [36.8, 125.1],
      at: [62.5, 145.5],
      wrist: [70.8, 134],
    },
  },
  bigPlug,
);

/**
 * Coilemur "Tesla Frame": an electrician robot, a coil on its hard cap, a
 * socket in its chest and a plug as big as its paw.
 */
export const COILEMUR: TailoredCostume = {
  overTail: TAIL_PLATE,
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, YELLOW),
      ...holding(sleeves(view), plug(view)),
      body: { over: (k) => electricianBody(k, dir) },
      flame: { keep: "", over: (k) => coilCap(k, dir) },
    };
  },
};
