import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { TailoredCostume } from "../../types";
import { blanket, shoulderStraps, type Blanket } from "../kit/blanket";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";

const INK = "#4c2b14";
const { front, left, side: near, far } = ARM_POSES.cindrake;
const sleeves = turnedUpSleeves(INK, { front, left, near, far });
const JACKET: Jacket = { ink: INK, hem: 149, wide: [33, 32], buttons: [142] };
const ROLL: Blanket = {
  up: [100, 131],
  left: [138, 128],
  half: 37,
  thick: 9.4,
  ink: INK,
};

/**
 * Cindrake "Ember Scout": out ahead of the others in a short trail jacket with
 * its sleeves turned up, a wool blanket on its back for the nights.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [149.4, 154.4], longer: 6, rides: 4 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        ...(dir === "left" && { under: (k) => blanket(k, dir, ROLL) }),
        over: (k) =>
          jacket(k, dir, JACKET) +
          shoulderStraps(dir, INK) +
          neckerchief(k, dir, INK) +
          (dir === "up" ? blanket(k, dir, ROLL) : ""),
      },
    };
  },
};
