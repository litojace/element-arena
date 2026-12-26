import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TailoredCostume } from "../../types";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { cape, overArms, type Cape } from "../kit/cape";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";

/** A small dipper, its handle bent up. */
const DIPPER: Constellation = {
  dots: [
    [-11, -5, 1.5],
    [-6, -3.6, 1.5],
    [-1.4, -0.4, 1.7],
    [-0.6, 5.4, 1.5],
    [6.6, 5.6, 1.5],
    [8.4, -0.8, 2.1],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 2]],
};
const MANTLE: Cape = {
  hem: 132,
  wide: { front: 37, side: 33 },
  // To one long point, in front and behind.
  falls: (u, dir) =>
    24 * Math.max(0, 1 - Math.abs(u - frontOf(dir)) / 0.95) ** 1.2,
  folds: [-0.7, 0.7],
  sign: { of: DIPPER, at: [0, 131] },
};
const DIADEM: Diadem = {
  head: "glacelle",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 23, wide: 8.6 },
    { round: -15, tall: 14, wide: 7, lean: -6 },
    { round: 15, tall: 14, wide: 7, lean: 6 },
  ],
};

/** Glacelle "Polar Oracle": a high-necked mantle to a point, a small dipper on it. */
export const GLACELLE: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => ({
    ...overArms(
      dir,
      (k) =>
        cape(k, dir, MANTLE) +
        standCollar(k, dir, {
          cloth: VELVET,
          lining: VELVET.deep,
          edge: EDGE.base,
          tall: 13,
          gap: 3.6,
        }),
    ),
    flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
  }),
};
