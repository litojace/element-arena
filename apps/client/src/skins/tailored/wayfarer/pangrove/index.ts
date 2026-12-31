import { line, smooth } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { blanket, shoulderStraps, type Blanket } from "../kit/blanket";
import { cape, capeArms, type Cape } from "../kit/cape";
import { MOSS } from "../kit/cloth";
import { neckerchief } from "../kit/neckerchief";
import { petals } from "../kit/petals";

const INK = "#3f2a12",
  FRONDS = 5;
const CAPE: Cape = {
  ink: INK,
  cut: {
    hem: 139,
    front: 44,
    side: [34, 40],
    parted: 5,
    edge: petals(FRONDS, 12),
  },
  // Down the middle of each frond, its rib.
  sewnOn: (_, on) =>
    Array.from({ length: FRONDS }, (__, i) => {
      const u = (Math.asin((2 * i + 1) / FRONDS - 1) * 2) / Math.PI;
      return line(smooth(on.down(u, 126, 142), false), MOSS.light, 1.3, 0.75);
    }).join(""),
};
const ROLL: Blanket = {
  up: [100, 126],
  left: [139, 126],
  half: 37,
  thick: 9,
  ink: INK,
};

/**
 * Pangrove "Fern Waykeeper": it keeps the way open where the ferns would close
 * it, in a cape that ends in fronds of its own.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...capeArms(view, CAPE),
      body: {
        ...(dir === "left" && { under: (k) => blanket(k, dir, ROLL) }),
        over: (k) =>
          cape(k, dir, CAPE) +
          shoulderStraps(dir, INK) +
          neckerchief(k, dir, INK),
      },
      // Over the scales of its back, which grow through the cape's.
      ...(dir === "up" && { wings: { over: (k) => blanket(k, dir, ROLL) } }),
    };
  },
};
