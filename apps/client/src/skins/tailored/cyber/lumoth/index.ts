import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { signalBody } from "./body";
import { CREAM, LEMON, MINT, PAW } from "./cloth";
import { signalLamp } from "./lamp";

const { front, side } = ARM_POSES.lumoth;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(MINT), { front, side, long: 0.7 }),
  MINT,
  side,
);
const lamp = stickInPaw(
  "signal-lamp",
  PAW,
  {
    down: {
      foot: [66.5, 157.5],
      top: [45.5, 120.5],
      at: [61.5, 146.5],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [73, 156.5],
      top: [41, 129.5],
      at: [63.6, 144.5],
      wrist: [70.8, 134],
    },
  },
  signalLamp,
);
/** A pilot's helmet: its feelers come out of it. */
const CAP: Helmet = {
  head: "lumoth",
  paint: CREAM,
  pods: LEMON,
  brow: 63,
  nape: 86,
  top: 44,
  seams: [
    [-0.4, 0.4],
    [-0.34, 0.3],
  ],
};

/**
 * Lumoth "Photon": a wind-up signal robot in a bell of a skirt, that talks to
 * ships with a shuttered lamp.
 */
export const LUMOTH: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, CREAM),
      ...holding(sleeves(view), lamp(view)),
      body: { over: (k) => signalBody(k, dir) },
      flame: { keep: "", over: (k) => helmet(k, dir, CAP) },
    };
  },
};
