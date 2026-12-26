import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { electricianBody } from "./body";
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
    down: { foot: [61, 161], top: [40, 121], at: [55, 151], wrist: [63, 137] },
    left: { foot: [63, 161], top: [36, 125], at: [56, 151], wrist: [66, 137] },
  },
  bigPlug,
);

/**
 * Coilemur "Tesla Frame": an electrician robot, a coil on its hard cap, a
 * socket in its chest and a plug as big as its paw.
 */
export const COILEMUR: TailoredCostume = {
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
