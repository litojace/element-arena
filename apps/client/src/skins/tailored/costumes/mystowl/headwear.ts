import type { Pt } from "../../../../champion-redesign/kit";
import { HEADS } from "../../../../champion-redesign/plush/base";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  palmHat,
  palmHatShade,
  silkTassel,
  type PalmHatFit,
} from "../../props/palm-hat";
import type { TailoredLayers, TailorView } from "../../types";
import { headscarf, SCARF, scarfShade } from "./headscarf";

/**
 * A Quan Họ singer's head: the palm hat level on the crown over the black
 * headscarf, its silk tassels at both cheeks.
 */
const HAT: Record<RedesignView, PalmHatFit> = {
  down: { at: [100, 48.4], across: 57, tilt: 9.6, rim: 8.4 },
  left: { at: [98, 48.4], across: 53, tilt: 9, rim: 8.4 },
  up: { at: [100, 48.4], across: 57, tilt: 9.6, rim: 8.4 },
};
/** Each tassel: where its cords leave the rim, and its knot. */
const TASSELS: Record<RedesignView, readonly (readonly [Pt, Pt])[]> = {
  down: [
    [
      [51, 60],
      [49.4, 92],
    ],
    [
      [149, 60],
      [150.6, 92],
    ],
  ],
  left: [
    [
      [112, 66],
      [113, 98],
    ],
  ],
  up: [
    [
      [51, 60],
      [49.4, 92],
    ],
    [
      [149, 60],
      [150.6, 92],
    ],
  ],
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      (dir === "up" ? "" : scarfShade(k, dir, "#1d3b2a")) +
      headscarf(k, dir) +
      palmHatShade(
        k,
        HAT[dir],
        SCARF.deep,
        HEADS[dir === "left" ? "round" : "front"],
      ),
  },
  flame: {
    over: (k) =>
      TASSELS[dir]
        .map(([from, to], i) => silkTassel(k, `t${i}`, from, to))
        .join("") + palmHat(k, HAT[dir]),
  },
});
