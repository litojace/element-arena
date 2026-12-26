import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredCostume, TailoredLayers, TailorView } from "../../types";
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
type Arm = Pick<RestingArm, "spine" | "wrist">;
const long = (arm: Arm): Arm => ({ ...arm, wrist: 0.7 });
const POSE = ARM_POSES.astrabun;
const RAISED_SIDE = raisedArm([105, 126], 38);
const RAISED = raisedArm(UNDER_SHOULDER, 0, 1, 4);

const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised";
  if (dir === "left")
    return {
      armR: sleeved(
        "near",
        raised ? RAISED_SIDE : long(POSE.holdSide!),
        SLEEVE,
        "across",
      ),
    };
  return {
    armR: sleeved("r", raised ? RAISED : long(POSE.hold!), SLEEVE, "under"),
    armL: sleeved(
      "l",
      otherArm(raised ? RAISED : long(POSE.front)),
      SLEEVE,
      "under",
    ),
  };
};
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
