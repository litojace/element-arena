import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { travellerBody } from "./body";
import { LILAC, MITT, PEARL } from "./cloth";
import { spaceHelmet } from "./helmet";
import { ringStaff } from "./ring-staff";

const LONG = 0.7;
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = jointed(
  pairOfSleeves(robotSleeve(LILAC), {
    front: endingAt(hold!, LONG),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  }),
  LILAC,
  holdSide!,
);

/**
 * Astrabun "Warp Unit": a traveller robot with a suitcase on its back, and a
 * staff that ends in the ring it hops through.
 */
export const ASTRABUN: TailoredCostume = {
  whole: true,
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...boots(dir, PEARL),
      ...worn,
      armR: {
        ...inMalletPaw(view, worn.armR, MITT, () => ""),
        under: (k) =>
          inMalletPaw(view, worn.armR, MITT, (at) => ringStaff(at)()).under!(k),
      },
      body: { over: (k) => travellerBody(k, dir) },
      flame: { keep: "", over: (k) => spaceHelmet(k, dir) },
    };
  },
};
