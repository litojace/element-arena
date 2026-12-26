import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { fabric } from "../../fabric";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import { type TailoredLayers, type TailorView } from "../../types";
import { BLUE, GOLD, INK } from "./cloth";

const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: INK,
  ease: [2.6, 3, 4.6],
  cuff: {
    fabric: fabric("silk", "#24589c", { light: "#7fb7ea" }),
    share: 0.16,
    line: GOLD,
  },
};
const POSE = ARM_POSES.voltkit;
/** How far back a raised sleeve begins: under the bodice, clear of bare fur. */
const REACH = 4;
/** The near arm raised, as it is drawn in profile (raised-arm.ts). */
const RAISED_SIDE = raisedArm([105, 126], 38);
const raised = (way: 1 | -1) =>
  raisedArm(
    [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
    0,
    way,
    REACH,
  );

export const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  const isRaised = arms === "raised";
  if (dir === "left")
    return {
      armR: sleeved(
        "near",
        isRaised ? RAISED_SIDE : POSE.side,
        SLEEVE,
        "across",
      ),
      ...(!isRaised && { armL: sleeved("far", POSE.far, SLEEVE, "under") }),
    };
  return {
    armR: sleeved("r", isRaised ? raised(1) : POSE.front, SLEEVE, "under"),
    armL: sleeved(
      "l",
      isRaised ? raised(-1) : otherArm(POSE.front),
      SLEEVE,
      "under",
    ),
  };
};
