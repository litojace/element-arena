import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import type { TailoredCostume } from "../../types";
import { COMET, ICE, INK, MITT, SPACE } from "./cloth";
import { cometStaff } from "./comet-staff";
import { flightHood } from "./flight-hood";
import { jetBoots, neckRing, spaceSuit } from "./space-suit";

const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  {
    fabric: ICE,
    ink: INK,
    ease: [3, 4.4, 4],
    cuff: { fabric: SPACE, share: 0.2, line: COMET },
    crush: 0.8,
  },
  {
    front: endingAt(hold!, 0.63),
    left: endingAt(front, 0.7),
    near: endingAt(holdSide!, 0.7),
  },
);

/**
 * Astrabun "Comet Strider": the crew's walker between the stars, in a quilted
 * space suit, a tame comet at the end of its staff.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...jetBoots(dir),
      ...worn,
      armR: {
        ...inMalletPaw(view, worn.armR, MITT, () => ""),
        under: (k) =>
          inMalletPaw(view, worn.armR, MITT, (at) => cometStaff(at)(k)).under!(
            k,
          ),
      },
      body: { over: (k) => spaceSuit(k, dir) + neckRing(dir) },
      flame: { keep: "", over: (k) => flightHood(k, dir) },
    };
  },
};
