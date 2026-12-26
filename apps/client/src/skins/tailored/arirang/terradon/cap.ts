import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { moss, pores, tangerine } from "../props/basalt";
import { BASALT, INK, LIT_EDGE, PORE } from "./cloth";

/**
 * The round stone cap every one of them wears: a low dome and a thick rolled
 * brim, moss at the top where the sprout comes through, and a tangerine
 * somebody left on the brim.
 */
interface Cap {
  dome: string;
  brim: string;
  /** The light along the brim's roll. */
  roll: string;
  moss: Parameters<typeof moss>[0];
  fruit: readonly [x: number, y: number];
}
const CAP: Record<RedesignView, Cap> = {
  down: {
    dome: "M64 66Q62 38 100 36Q138 38 136 66Q118 74 100 74Q82 74 64 66Z",
    brim: "M50 72Q46 61 58 58Q78 63 100 63Q122 63 142 58Q154 61 150 72Q148 80 138 79Q120 73 100 73Q80 73 62 79Q52 80 50 72Z",
    roll: "M54 65Q76 69 100 68.6Q124 69 146 65",
    moss: [
      [88, 39, 4],
      [94, 36.6, 4.6],
      [106, 36.6, 4.6],
      [112, 39.4, 3.8],
      [100, 38, 5],
      [57, 60, 3.4],
      [63, 61.6, 3.8],
    ],
    fruit: [131, 53],
  },
  left: {
    dome: "M66 62Q66 37 100 36Q134 39 136 70Q118 72 100 69Q82 66 66 62Z",
    brim: "M53 65Q50 54 61 53Q80 60 102 61.6Q126 64 145 65Q155 69 149.6 78Q144 85 134 81Q118 74.6 100 72.6Q80 70 62 73Q54 72.6 53 65Z",
    roll: "M57 59Q78 66 101 67.6Q126 69 147 71.6",
    moss: [
      [88, 38.6, 4],
      [94, 36.4, 4.6],
      [106, 37, 4.6],
      [112, 39.8, 3.8],
      [100, 37.6, 5],
      [138, 65, 3.8],
      [144, 67.4, 3.2],
    ],
    fruit: [82, 51],
  },
  up: {
    dome: "M64 66Q62 38 100 36Q138 38 136 66Q118 76 100 76Q82 76 64 66Z",
    brim: "M50 70Q46 60 58 57Q78 66 100 66Q122 66 142 57Q154 60 150 70Q146 80 134 83Q118 87 100 87Q82 87 66 83Q54 80 50 70Z",
    roll: "M54 65Q76 74 100 74Q124 74 146 65",
    moss: [
      [88, 39, 4],
      [94, 36.6, 4.6],
      [106, 36.6, 4.6],
      [112, 39.4, 3.8],
      [100, 38, 5],
      [137, 61, 3.8],
      [143, 59.6, 3.2],
    ],
    fruit: [69, 54],
  },
};
export const cap = (dir: RedesignView) => (k: Kit) => {
  const { dome, brim, roll, moss: tufts, fruit } = CAP[dir];
  const stone = { hole: PORE, lit: LIT_EDGE };
  return (
    k.form(
      dome,
      k.radial(
        "dome",
        [84, 44, 58],
        [
          [0, BASALT.light],
          [0.42, BASALT.base],
          [1, BASALT.deep],
        ],
      ),
      pores([66, 38, 136, 68], 20, stone) + flat(brim, BASALT.deep, 0.5),
    ) +
    k.form(
      brim,
      clothFill(k, "brim", BASALT, [60, 56, 140, 84]),
      line(roll, LIT_EDGE, 5, 0.22) +
        line(roll, LIT_EDGE, 2.2, 0.35) +
        pores([52, 58, 148, 86], 20, stone),
    ) +
    moss(tufts, INK) +
    tangerine(...fruit, 8, INK)
  );
};
