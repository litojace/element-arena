import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { fabric } from "../../fabric";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import { type TailoredLayers, type TailorView } from "../../types";
import { BLUE, GOLD } from "./cloth";

const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: "#583610",
  ease: [2.6, 3, 4.6],
  cuff: {
    fabric: fabric("silk", "#24589c", { light: "#7fb7ea" }),
    share: 0.16,
    line: GOLD,
  },
};
const POSE = ARM_POSES.voltkit;
/** How far back a raised sleeve begins, on a shirt worn shut and worn open. */
const REACH = {
  shut: { front: 0, side: 0 },
  open: { front: -6, side: 8 },
};
export const sleeves = (
  { dir, arms }: TailorView,
  worn: keyof typeof REACH = "shut",
): TailoredLayers => {
  const { front, side } = REACH[worn];
  if (arms === "raised")
    return dir === "left"
      ? {
          armR: sleeved(
            "up",
            raisedArm([105, 126], 38, 1, side),
            SLEEVE,
            "raised",
          ),
        }
      : {
          armR: sleeved(
            "up",
            raisedArm([116, 126], 0, 1, front),
            SLEEVE,
            "raised",
          ),
          armL: sleeved(
            "up",
            raisedArm([84, 126], 0, -1, front),
            SLEEVE,
            "raised",
          ),
        };
  return dir === "left"
    ? {
        armR: sleeved("near", POSE.side, SLEEVE, "across"),
        armL: sleeved("far", POSE.far, SLEEVE, "behind"),
      }
    : {
        armR: sleeved("r", POSE.front, SLEEVE, "beside"),
        armL: sleeved("l", otherArm(POSE.front), SLEEVE, "beside"),
      };
};
