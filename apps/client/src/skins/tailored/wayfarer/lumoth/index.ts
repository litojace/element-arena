import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { petals } from "../kit/petals";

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
          hipSatchel(k, dir, { ink: INK, size: 0.84, by: [0, 1] }) +
          cape(k, dir, CAPE) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
