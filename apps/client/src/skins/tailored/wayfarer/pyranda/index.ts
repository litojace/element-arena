import type { TailoredCostume } from "../../types";
import { blanket, type Blanket } from "../kit/blanket";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";
import { petals } from "../kit/petals";

const INK = "#39200f";
const CAPE: Cape = {
  ink: INK,
  cut: {
    hem: 134,
    front: 40,
    side: [31, 36],
    // Wide enough for the chestnut it holds to show between its fronts.
    parted: 11,
    edge: petals(6, 9, true),
  },
};
const ROLL: Blanket = {
  up: [100, 128],
  left: [134, 127],
  half: 34,
  thick: 8.8,
  ink: INK,
};

/**
 * Pyranda "Maple Rambler": gone to see the leaves turn, in a cape whose hem is
 * cut in points like theirs, a blanket along for when it gets cold.
 */
export const PYRANDA: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => {
    const worn = overArms(
      dir,
      (k) =>
        cape(k, dir, CAPE) +
        neckerchief(k, dir, INK, 0.5) +
        (dir === "up" ? blanket(k, dir, ROLL) : ""),
    );
    return dir === "left"
      ? { ...worn, body: { under: (k) => blanket(k, dir, ROLL) } }
      : worn;
  },
};
