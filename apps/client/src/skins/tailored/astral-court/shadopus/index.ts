import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TailoredCostume } from "../../types";
import { cape, type Cape } from "../kit/cape";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";

/** A loose turn and a half, opening out from its bright middle. */
const SPIRAL: Constellation = {
  dots: [
    [0, 0.4, 2.2],
    [3.8, -1.6, 1.2],
    [1.4, -5.4, 1.4],
    [-4.6, -4.6, 1.3],
    [-6.8, 1.4, 1.7],
    [-2.4, 6.6, 1.3],
    [4.8, 6.8, 1.5],
    [9.4, 1.4, 1.9],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 6, 7]],
};
const CAPE: Cape = {
  hem: 153,
  wide: { front: 44, side: 40 },
  gap: [0.12, 0.26],
  underArms: true,
  sign: { of: SPIRAL, at: [0.06, 132], size: 1.2, onBack: true },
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
  overTail: { hem: [153, 160.6], longer: 2, out: [57, 144.6] },
  armholes: VELVET.base,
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
