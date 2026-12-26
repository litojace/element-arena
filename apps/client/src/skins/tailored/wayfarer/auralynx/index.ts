import type { TailoredCostume } from "../../types";
import { blanket, shoulderStraps, type Blanket } from "../kit/blanket";
import { cape, capeArms, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";

const INK = "#4e2516";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 144, front: 45, side: [33, 41], parted: 12 },
};
const ROLL: Blanket = {
  up: [100, 131],
  left: [140, 127],
  half: 40,
  thick: 9.4,
  ink: INK,
};

/**
 * Auralynx "Alpine Wayfinder": for the high passes, the long cape and a wool
 * blanket rolled on its back.
 */
export const AURALYNX: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...capeArms(view, CAPE),
      body: {
        ...(dir === "left" && { under: (k) => blanket(k, dir, ROLL) }),
        over: (k) =>
          cape(k, dir, CAPE) +
          shoulderStraps(dir, INK) +
          neckerchief(k, dir, INK) +
          (dir === "up" ? blanket(k, dir, ROLL) : ""),
      },
    };
  },
};
