import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";

const INK = "#432f11";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 141, front: 44, side: [35, 39], tier: 128, parted: 7 },
};

/**
 * Tidefin "Coastal Courier": the double cape of those who carry the mail along
 * the coast in any weather, and a satchel that stays dry under it.
 */
export const TIDEFIN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...capeArms(view, CAPE),
      body: {
        over: (k) =>
          hipSatchel(k, dir, { ink: INK, size: 0.88, by: [-1, 5.6] }) +
          cape(k, dir, CAPE) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
