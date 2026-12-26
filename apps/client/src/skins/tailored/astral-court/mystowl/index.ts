import type { TailoredCostume } from "../../types";
import { cape, overArms, type Cape } from "../kit/cape";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";

/** An open book, its two pages rising from the spine. */
const BOOK: Constellation = {
  dots: [
    [-9.4, -5, 1.6],
    [0, -2, 1.4],
    [9.4, -5, 1.6],
    [9.4, 4, 1.6],
    [0, 7, 2],
    [-9.4, 4, 1.6],
  ],
  runs: [
    [0, 1, 2, 3, 4, 5, 0],
    [1, 4],
  ],
};
const SCALLOPS = 7;
const CAPELET: Cape = {
  hem: 138,
  wide: { front: 44, side: 36 },
  // Seven soft scallops round what is seen of it.
  falls: (u) => 4.6 * Math.abs(Math.sin(((u + 1) / 2) * Math.PI * SCALLOPS)),
  folds: [-0.72, 0.72],
  sign: { of: BOOK, at: [0, 128], size: 1.1 },
};
const DIADEM: Diadem = {
  head: "mystowl",
  brow: 68,
  nape: 76,
  crystals: [
    { round: -30, tall: 13, wide: 9, lean: -20 },
    { round: 30, tall: 13, wide: 9, lean: 20 },
  ],
};

/** Mystowl "Star Archivist": a scalloped capelet with an open book sewn on it. */
export const MYSTOWL: TailoredCostume = {
  onShoulders: true,
  ownCrest: true,
  dress: ({ dir }) => ({
    ...overArms(dir, (k) => cape(k, dir, CAPELET), "scarf"),
    head: { over: (k) => diadem(k, dir, DIADEM) },
  }),
};
