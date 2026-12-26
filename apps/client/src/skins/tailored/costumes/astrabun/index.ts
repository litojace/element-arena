import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { cloudCollar } from "./cloud-collar";
import { GOLD, INK, MOON, THREAD } from "./cloth";
import { lantern } from "./lantern";
import { moonlit } from "./moon";
import { robe } from "./robe";

/** The robe's wide sleeves, their ends in the collar's gold. */
const SLEEVE: SleeveCut = {
  fabric: MOON,
  ink: INK,
  ease: [2.6, 5, 9],
  bow: 4,
  cuff: { fabric: GOLD, share: 0.16, line: THREAD },
  crush: 0.5,
};
const LONG = 0.7;
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(hold!, LONG),
  left: endingAt(front, LONG),
  near: endingAt(holdSide!, LONG),
});
/**
 * Astrabun "Thỏ Ngọc": the jade rabbit of the full moon in a white giao lĩnh
 * and a cloud collar, with a rabbit lantern on a bamboo rod.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  onShoulders: true,
  dress(view) {
    const { dir } = view,
      worn = sleeves(view),
      held = lantern(view);
    return {
      ...moonlit(view),
      ...worn,
      // The rod stays in the paw, under the sleeve that holds it.
      armR: { ...worn.armR, under: held.armR?.under },
      // From behind the collar goes with the robe, which lies over the arms.
      ...(dir === "up"
        ? { body: { over: (k) => robe[dir](k) + cloudCollar(dir)(k) } }
        : {
            body: { over: robe[dir] },
            shoulder: { over: cloudCollar(dir) },
          }),
    };
  },
};
