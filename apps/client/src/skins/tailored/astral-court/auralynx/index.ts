import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Cut } from "../../alma-mexicana/garment";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TailoredCostume } from "../../types";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";

const WHOLE = cutTo({ hem: 166, wide: [37, 36] });
/** Split up the front, as a rider's is. */
const SPLIT: Cut = {
  ...WHOLE,
  shape: {
    front:
      "M85 107Q78 112 74 120.6Q69.6 141 63 166Q79 171.6 95 171.4L100 149L105 171.4Q121 171.6 137 166Q130.4 141 126 120.6Q122 112 115 107Z",
    side: "M88 107Q81 112 77 121.6Q73.6 141 66 166Q70 169 75.4 170.2L84 149L90 171.4Q117 172.4 137.4 166Q130 141 123 120.6Q119 112 112 107Z",
  },
};
const EDGES: Record<RedesignView, string> = {
  down: "M63 166Q79 171.6 95 171.4L100 149L105 171.4Q121 171.6 137 166",
  left: "M66 166Q70 169 75.4 170.2L84 149L90 171.4Q117 172.4 137.4 166",
  up: "M63 166Q82 171.4 100 171.4Q118 171.4 137 166",
};
/** A shield as a kite is cut. */
const SHIELD: Constellation = {
  dots: [
    [-6.6, -7, 1.7],
    [0, -9, 1.4],
    [6.6, -7, 1.7],
    [5, 2, 1.4],
    [0, 9, 2],
    [-5, 2, 1.4],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 0]],
};
const DIADEM: Diadem = {
  head: "auralynx",
  brow: 69,
  nape: 78,
  dip: 3,
  crystals: [
    { round: -27, tall: 11.4, wide: 8, lean: -20, cut: "leaf" },
    { round: 27, tall: 11.4, wide: 8, lean: 20, cut: "leaf" },
    { round: 0, tall: 15, wide: 10 },
  ],
};

/** Auralynx "Lunar Paladin": a sleeveless surcoat, a shield sewn on its breast. */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [166, 171] },
  dress: ({ dir }) => ({
    body: {
      over: (k) =>
        velvet(k, dir, {
          cut: dir === "up" ? WHOLE : SPLIT,
          edges: EDGES[dir],
          armholes: true,
          sign: { of: SHIELD, at: [0, 132.4], size: 0.88 },
        }) +
        standCollar(k, dir, {
          cloth: VELVET,
          lining: VELVET.deep,
          edge: EDGE.base,
        }),
    },
    flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
  }),
};
