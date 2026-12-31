import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";

const INK = "#5c3619";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 137, front: 43, side: [35, 39] },
};

/**
 * Voltkit "Amber Pathfinder": first down any path, in a round trail cape to
 * the elbows, its satchel hung under it.
 */
export const VOLTKIT: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...capeArms(view, CAPE),
      body: {
        over: (k) =>
          // From behind it hangs out of sight, under the thick of its tail.
          hipSatchel(k, dir, {
            ink: INK,
            size: 0.9,
            by: [0, 3.4],
            ...(dir === "up" && { by: [11, 1] as const }),
          }) +
          cape(k, dir, CAPE) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
