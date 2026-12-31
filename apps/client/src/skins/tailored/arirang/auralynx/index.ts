import { line } from "../../../../champion-redesign/kit";
import { holding } from "../../holding";
import { practiceBelt } from "../../props/practice-belt";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { headband } from "../props/headband";
import { boards } from "./boards";
import { BLACK, GOLD, INK, RED, WHITE } from "./cloth";
import { dobok, sleeves } from "./dobok";

/** Three grades, worked in gold at the end of the belt. */
const GRADES = [5, 7, 9];
/**
 * Auralynx "Taekwondo": a black belt in a white dobok with the black neck, a
 * red band round the brow, a half of the board it has just broken in each paw.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [163.6, 168.8] },
  ownCrest: true,
  bareWrists: true,
  dress: (view) => ({
    ...holding(sleeves(view), boards(view)),
    ...trousersOf(view.dir, WHITE),
    body: {
      over: (k) =>
        dobok(k, view.dir) +
        practiceBelt(k, view.dir, {
          cloth: BLACK,
          ink: INK,
          worked: ([x, y], half) =>
            GRADES.map((up) =>
              line(`M${x - half} ${y - up}H${x + half}`, GOLD, 1),
            ).join(""),
        }),
    },
    head: {
      over: (k) =>
        headband(k, view.dir, {
          cloth: RED,
          ink: INK,
          y: 66,
          deep: 9,
          behind: 74,
        }),
    },
  }),
};
