import type { TailoredCostume } from "../../types";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { petals } from "../kit/petals";
import { satchel, strap } from "../kit/satchel";

const INK = "#4d3515";
const CAPE: Cape = {
  ink: INK,
  cut: {
    hem: 136,
    front: 42,
    side: [34, 38],
    parted: 4,
    edge: petals(6, 6),
  },
};

/**
 * Lumoth "Meadow Surveyor": a capelet cut round its hem in petals, and a small
 * satchel for whatever the meadow has to show.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...capeArms(view, CAPE),
      body: {
        over: (k) =>
          (dir === "up"
            ? strap("M116 128L86 152", INK, 3)
            : dir === "left"
              ? strap("M107 132V150M119 132V150", INK, 3)
              : strap("M112 132V150M124 132V150", INK, 3)) +
          satchel(
            k,
            dir === "up"
              ? { at: [82, 149], size: 0.84, lean: 4, wide: 0.8 }
              : dir === "left"
                ? { at: [113, 147], size: 0.84, lean: -3 }
                : { at: [118, 148], size: 0.84, lean: -4 },
          ) +
          cape(k, dir, CAPE) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
