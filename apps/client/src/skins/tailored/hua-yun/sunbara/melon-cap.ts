import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit } from "../../types";
import { tangerine } from "../props/tangerine";
import { BLACK, GOLD, INK, RED } from "./cloth";

/**
 * The melon cap: six gores of black silk like the rind of half a melon, a
 * stiff band round its foot. A tangerine takes the place of the knob.
 */
interface Cap {
  dome: string;
  gores: string;
  band: readonly Pt[];
  top: Pt;
}
const CAP: Record<RedesignView, Cap> = {
  down: {
    dome: "M67 71Q66 54 78 46Q88 40 100 40Q112 40 122 46Q134 54 133 71Q100 56 67 71Z",
    gores:
      "M100 40V62M100 40Q84 44 79 66M100 40Q116 44 121 66M100 40Q74 44 69 68M100 40Q126 44 131 68",
    band: [
      [66, 72],
      [82, 65],
      [100, 62.6],
      [118, 65],
      [134, 72],
    ],
    top: [100, 32],
  },
  left: {
    dome: "M75 66Q75 50 86 44Q96 39 106 41.4Q120 46 124 60L124.6 72Q100 56 75 66Z",
    gores:
      "M99 40Q90 48 88 63M99 40Q104 50 104 63M99 40Q116 48 118 68M99 40Q80 46 78 64",
    band: [
      [74, 66.6],
      [88, 62.6],
      [102, 63],
      [114, 67],
      [125.6, 74],
    ],
    top: [98, 32],
  },
  up: {
    dome: "M67 68Q66 54 78 46Q88 40 100 40Q112 40 122 46Q134 54 133 68Q100 88 67 68Z",
    gores:
      "M100 40V80M100 40Q82 48 80 75M100 40Q118 48 120 75M100 40Q72 44 69 69M100 40Q128 44 131 69",
    band: [
      [66, 68.6],
      [82, 75.4],
      [100, 78],
      [118, 75.4],
      [134, 68.6],
    ],
    top: [100, 32],
  },
};
export const melonCap = (dir: RedesignView) => (k: Kit) => {
  const { dome, gores, band, top } = CAP[dir],
    d = smooth(band, false);
  return (
    k.form(
      dome,
      clothFill(k, "cap", BLACK, [70, 42, 130, 70]),
      line(gores, BLACK.deep, 1.8, 0.95) +
        line(gores, BLACK.light, 0.7, 0.5).replace(
          "<path ",
          '<path transform="translate(1.4 0)" ',
        ) +
        fading(k, "capfoot", band, -8, BLACK.deep, 0.7, true),
    ) +
    line(d, INK, 10.6) +
    line(d, RED.base, 7) +
    line(d, GOLD.base, 1.7).replace(
      "<path ",
      '<path transform="translate(0 2.4)" ',
    ) +
    line(d, RED.light, 1.2, 0.8).replace(
      "<path ",
      '<path transform="translate(0 -2.4)" ',
    ) +
    tangerine(k, { at: top, leaf: dir === "up" ? -1 : 1 })
  );
};
