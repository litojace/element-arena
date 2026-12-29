import type { TailoredCostume } from "../../types";
import { cape, clasp, overArms, type Cape } from "../kit/cape";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";

/** A crag: one tall peak, and a lower one on its shoulder. */
const PEAK: Constellation = {
  dots: [
    [-8.6, 5, 1.4],
    [-2, -6.4, 2.4],
    [2.4, -0.4, 1.2],
    [6, -2.6, 1.6],
    [9, 5.6, 1.3],
    [0.6, 7, 1.2],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 0]],
};
const CAPE: Cape = {
  hem: 144,
  wide: { front: 45, side: 37 },
  gap: [0.1, 0.34],
  sign: { of: PEAK, at: [0.54, 130], size: 1.15 },
};
const DIADEM: Diadem = {
  head: "cindrake",
  brow: 68,
  nape: 78,
  dip: 2.4,
  crystals: [
    { round: 0, tall: 13, wide: 10, cut: "drop", hung: true },
    { round: -24, tall: 8, wide: 9, cut: "round" },
    { round: 24, tall: 8, wide: 9, cut: "round" },
  ],
};

/** Cindrake "Solar Regent": a regent's short cape, one drop on its brow. */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [148.2, 151.8], longer: 6, from: 132, on: "scarf" },
  onShoulders: true,
  ownCrest: true,
  dress: ({ dir }) => ({
    ...overArms(
      dir,
      (k) =>
        cape(k, dir, CAPE) +
        (dir === "down"
          ? clasp(100, 121, 6)
          : dir === "left"
            ? clasp(80, 121, 4)
            : ""),
      "scarf",
    ),
    head: { over: (k) => diadem(k, dir, DIADEM) },
  }),
};
