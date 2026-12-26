import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { headband } from "../props/headband";
import { apron } from "./apron";
import { CREAM, INDIGO, INK, SHADE } from "./cloth";
import { jar, ropes } from "./jar";

const { front, side } = ARM_POSES.mossloth;
/** Its sleeves pushed up, as the wheel is wet work. */
const LONG = 0.5;
const sleeves = pairOfSleeves(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.4, 4, 4.4],
    cuff: { fabric: CREAM, share: 0.24, line: CREAM.deep },
    crush: 0.8,
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
const jacket = jeogori({
  cloth: CREAM,
  collar: INDIGO,
  ink: INK,
  shade: SHADE,
  foot: 161,
});
/**
 * Mossloth "Onggi": a potter in a clay-marked apron over work clothes, a cloth
 * round the head, taking a brown glazed jar home on its back.
 */
export const MOSSLOTH: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress(view) {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...trousersOf(dir, CREAM),
      body: {
        over: (k) =>
          seatOf(k, dir, CREAM, 160) +
          jacket(view)(k) +
          (dir === "up" ? "" : ropes(dir)) +
          apron(k, ROUND[sideOf(dir)], dir),
      },
      wings: jar(dir),
      head: {
        over: (k) =>
          headband(k, dir, {
            cloth: INDIGO,
            ink: INK,
            y: 62,
            deep: 10,
            behind: 70,
          }),
      },
    };
  },
};
