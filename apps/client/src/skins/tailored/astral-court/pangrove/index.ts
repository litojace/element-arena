import type { Cut } from "../../alma-mexicana/garment";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import type { TailoredCostume } from "../../types";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";

const { on } = cutTo({ hem: 150, wide: [35, 34], sag: 5 });
/** Its hem: leaves laid side by side, each to its own soft tip. */
const HEM = {
  front:
    "M65 148Q67 158 73.6 163Q81 159 82.4 152.6Q84 162 91.4 167Q99 162 100 154Q101 162 108.6 167Q116 162 117.6 152.6Q119 159 126.4 163Q133 158 135 148",
  side: "M67.4 148Q69 158 75.6 163Q83 159 84.4 152.6Q86 162 93.4 167Q101 162 102 154Q103 162 110.6 167Q118 162 119.4 152.6Q121 159 128 163Q133.6 158 135.4 148",
} as const;
const down = (hem: string) => hem.replace("M", "L");
const JERKIN: Cut = {
  shape: {
    front: `M85 107Q78 112 74 120.6Q69.6 134 65 148${down(HEM.front)}Q130.4 134 126 120.6Q122 112 115 107Z`,
    side: `M88 107Q81 112 77 121.6Q72.6 134 67.4 148${down(HEM.side)}Q130 134 123 120.6Q119 112 112 107Z`,
  },
  on,
  hem: 158,
};
/** A young twig, bent: three leaves off it, each at its own height. */
const TWIG: Constellation = {
  dots: [
    [-6.4, 8.6, 1.3],
    [-2.6, 3.4, 1.5],
    [4.6, 3.8, 2],
    [-0.8, -1.8, 1.3],
    [-7.6, -4, 1.8],
    [3.4, -6.4, 1.4],
    [8.4, -9.4, 2.2],
  ],
  runs: [
    [0, 1, 3, 5, 6],
    [1, 2],
    [3, 4],
  ],
};
const DIADEM: Diadem = {
  head: "pangrove",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 15, wide: 9, cut: "leaf" },
    { round: -14, tall: 13, wide: 8.4, cut: "leaf", lean: -34 },
    { round: 14, tall: 13, wide: 8.4, cut: "leaf", lean: 34 },
  ],
};

/** Pangrove "Verdant Zodiac": a sleeveless jerkin cut in leaves, a twig sewn on it. */
export const PANGROVE: TailoredCostume = {
  ownCrest: true,
  dress: ({ dir }) => ({
    body: {
      over: (k) =>
        velvet(k, dir, {
          cut: JERKIN,
          edges: HEM[dir === "left" ? "side" : "front"],
          armholes: true,
          sign: { of: TWIG, at: [0, 137], size: 1.05 },
        }) +
        standCollar(k, dir, {
          cloth: VELVET,
          lining: VELVET.deep,
          edge: EDGE.base,
        }),
    },
    // Its ears lie over the ends of the band.
    head: { over: (k) => diadem(k, dir, DIADEM) },
  }),
};
