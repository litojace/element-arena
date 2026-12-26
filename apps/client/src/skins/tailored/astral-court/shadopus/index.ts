import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TailoredCostume } from "../../types";
import { cape, type Cape } from "../kit/cape";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";

/** A loose turn and a half, opening out. */
const SPIRAL: Constellation = {
  dots: [
    [0, 0, 2],
    [3.6, -2.6, 1.3],
    [-1.4, -5.6, 1.4],
    [-6, 0.4, 1.5],
    [-1, 6.4, 1.6],
    [7.4, 4, 1.7],
  ],
  runs: [[0, 1, 2, 3, 4, 5]],
};
const CAPE: Cape = {
  hem: 153,
  wide: { front: 44, side: 40 },
  gap: [0.12, 0.26],
  underArms: true,
  sign: { of: SPIRAL, at: [0.06, 132], size: 1.4, onBack: true },
};
const DIADEM: Diadem = {
  head: "shadopus",
  brow: 62,
  nape: 66,
  crystals: [
    { round: 0, tall: 13, wide: 10, cut: "round" },
    { round: -19, tall: 9, wide: 7.6, lean: -8 },
    { round: 19, tall: 9, wide: 7.6, lean: 8 },
  ],
};

/** Shadopus "Nebula Illusionist": a high-collared cape, a loose spiral sewn on it. */
export const SHADOPUS: TailoredCostume = {
  ownCrest: true,
  dress: ({ dir }) => ({
    body: {
      over: (k) =>
        cape(k, dir, CAPE) +
        standCollar(k, dir, {
          cloth: VELVET,
          lining: VELVET.deep,
          edge: EDGE.base,
          tall: 14,
          gap: 7,
        }),
    },
    head: { over: (k) => diadem(k, dir, DIADEM) },
  }),
};
