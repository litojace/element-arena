import { bars, line, type SpinePoint } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { fabric } from "../../fabric";
import { BRONZE, IRON } from "../../props/iron";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { INK, PLATE } from "./armor";

/** Three iron bands lapped down the upper arm, the lowest edged in bronze. */
const bands = (spots: readonly SpinePoint[]) => {
  const laps = bars([spots[4], spots[6]], 0.5);
  return (
    line(laps, IRON.deep, 3) +
    `<path d="${laps}" transform="translate(-.6 1.7)" fill="none" stroke="${IRON.lit}" stroke-width="1" opacity=".8"/>`
  );
};
const SLEEVE: SleeveCut = {
  fabric: PLATE,
  ink: INK,
  ease: [2.6, 3, 4],
  crush: 0,
  worn: bands,
  bow: 2.4,
  cuff: {
    fabric: fabric("silk", BRONZE.base, {
      light: BRONZE.lit,
      deep: BRONZE.deep,
    }),
    share: 0.2,
    line: BRONZE.lit,
  },
};
type Arm = Pick<RestingArm, "spine" | "wrist">;
/** They end above the bracers, which are the champion's own. */
const short = (arm: Arm, wrist = 0.42): Arm => ({ ...arm, wrist });
const POSE = ARM_POSES.cindrake;
/** The near arm raised, as it is drawn in profile (raised-arm.ts). */
const RAISED_SIDE = short(raisedArm([105, 126], 38), 0.44);
const RAISED = short(raisedArm(UNDER_SHOULDER, 0, 1, 4), 0.44);

export const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  const isRaised = arms === "raised";
  if (dir === "left")
    return {
      armR: sleeved(
        "near",
        isRaised ? RAISED_SIDE : short(POSE.side),
        SLEEVE,
        "across",
      ),
      ...(!isRaised && {
        armL: sleeved("far", short(POSE.far), SLEEVE, "under"),
      }),
    };
  const right = isRaised ? RAISED : short(POSE.front),
    left = isRaised ? RAISED : short(POSE.left);
  return {
    armR: sleeved("r", right, SLEEVE, "under"),
    armL: sleeved("l", otherArm(left), SLEEVE, "under"),
  };
};
