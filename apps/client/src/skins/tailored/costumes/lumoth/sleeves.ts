import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { GOLD, INK, JADE, THREAD } from "./cloth";

/** Wide court sleeves that end in the collar's cloth. */
const SLEEVE: SleeveCut = {
  fabric: GOLD,
  ink: INK,
  ease: [2.6, 4.6, 8],
  bow: 3.6,
  cuff: { fabric: JADE, share: 0.2, line: THREAD },
  crush: 0.55,
};
type Arm = Pick<RestingArm, "spine" | "wrist">;
/** Longer than the arm's own cuff line: they fall over the wrist. */
const long = (arm: Arm): Arm => ({ ...arm, wrist: 0.72 });
const POSE = ARM_POSES.lumoth;
const RAISED_SIDE = raisedArm([105, 126], 38);
const RAISED = raisedArm(UNDER_SHOULDER, 0, 1, 4);

export const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised";
  if (dir === "left")
    return {
      armR: sleeved(
        "near",
        raised ? RAISED_SIDE : long(POSE.side),
        SLEEVE,
        "across",
      ),
      ...(!raised && { armL: sleeved("far", long(POSE.far), SLEEVE, "under") }),
    };
  const right = raised ? RAISED : long(POSE.front);
  return {
    armR: sleeved("r", right, SLEEVE, "under"),
    armL: sleeved("l", otherArm(right), SLEEVE, "under"),
  };
};
