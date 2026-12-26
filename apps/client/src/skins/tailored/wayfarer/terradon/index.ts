import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { TailoredCostume } from "../../types";
import { blanket, type Blanket } from "../kit/blanket";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";

const INK = "#3c2411";
const { front, side: near, far } = ARM_POSES.terradon;
const sleeves = turnedUpSleeves(INK, { front, near, far }, 0.5);
const JACKET: Jacket = { ink: INK, hem: 151, wide: [36, 34], buttons: [] };
/** Under the shell, as under a pack: its garden wants the sun. */
const ROLL: Blanket = {
  up: [100, 157],
  left: [141, 155],
  half: 30,
  thick: 8.4,
  ink: INK,
};

/**
 * Terradon "Old Trail Keeper": it has walked every path twice, in an old jacket
 * worn open, a blanket strapped under its shell.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) => jacket(k, dir, JACKET) + neckerchief(k, dir, INK),
      },
      ...(dir !== "down" && {
        wings: { over: (k) => blanket(k, dir, ROLL) },
      }),
    };
  },
};
