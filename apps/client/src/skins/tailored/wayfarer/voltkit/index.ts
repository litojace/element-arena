import type { TailoredCostume } from "../../types";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { satchel, strap } from "../kit/satchel";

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
          (dir === "up"
            ? strap("M118 128L80 150", INK)
            : dir === "left"
              ? strap("M106 132V150M120 132V150", INK, 3.4)
              : strap("M109 132V150M124 132V150", INK, 3.4)) +
          satchel(
            k,
            dir === "up"
              ? { at: [80, 148], lean: 4, wide: 0.8 }
              : dir === "left"
                ? { at: [114, 146], lean: -3 }
                : { at: [117, 147], lean: -4 },
          ) +
          cape(k, dir, CAPE) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
