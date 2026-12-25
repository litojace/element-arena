import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { fabric } from "../../fabric";
import { otherArm, raisedArm, sleeve, type SleeveCut } from "../../sleeve";
import { type TailoredLayers, type TailorView } from "../../types";
import { BLUE, GOLD } from "./cloth";

const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ease: [2.6, 3, 4.6],
  cuff: {
    fabric: fabric("silk", "#24589c", { light: "#7fb7ea" }),
    share: 0.16,
    line: GOLD,
  },
};
const POSE = ARM_POSES.voltkit;
export const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised")
    return dir === "left"
      ? {
          armR: {
            over: (k) => sleeve(k, "up", raisedArm([105, 126], 38), SLEEVE),
          },
        }
      : {
          armR: { over: (k) => sleeve(k, "up", raisedArm([116, 126]), SLEEVE) },
          armL: {
            over: (k) => sleeve(k, "up", raisedArm([84, 126], 0, -1), SLEEVE),
          },
        };
  if (dir === "left")
    return {
      armR: {
        over: (k) =>
          sleeve(k, "near", POSE.side, SLEEVE, { outer: 2, inner: 2 }),
      },
      armL: { over: (k) => sleeve(k, "far", POSE.far, SLEEVE) },
    };
  return {
    armR: { over: (k) => sleeve(k, "r", POSE.front, SLEEVE, { inner: 3 }) },
    armL: {
      over: (k) => sleeve(k, "l", otherArm(POSE.front), SLEEVE, { inner: 3 }),
    },
  };
};
