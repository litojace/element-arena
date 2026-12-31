import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { TailoredCostume } from "../../types";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";
import { satchel, strap } from "../kit/satchel";

const INK = "#402114";
const { front, left, side: near, far } = ARM_POSES.coilemur;
const sleeves = turnedUpSleeves(INK, { front, left, near, far }, 0.46);
const JACKET: Jacket = { ink: INK, hem: 143, wide: [32, 31], buttons: [] };

/**
 * Coilemur "Canopy Messenger": a cropped jacket that is never in the way of a
 * jump, and the messenger's bag on its back.
 */
export const COILEMUR: TailoredCostume = {
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        ...(dir === "left" && {
          under: (k) =>
            satchel(k, { at: [133, 131], size: 1.2, wide: 0.6, lean: -6 }),
        }),
        over: (k) =>
          jacket(k, dir, JACKET) +
          (dir === "up"
            ? neckerchief(k, dir, INK) +
              strap("M78 114L88 124M126 135L108 126", INK) +
              // Above the root of its tail.
              satchel(k, { at: [98.6, 121.6], size: 1.04, lean: 5 })
            : strap(
                dir === "left"
                  ? "M80 118Q92 138 128 142"
                  : "M78 114Q96 136 131 140",
                INK,
              ) + neckerchief(k, dir, INK)),
      },
    };
  },
};
