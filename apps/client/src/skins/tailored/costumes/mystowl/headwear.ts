import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  palmHat,
  palmHatRim,
  palmHatUnder,
  type PalmHatFit,
} from "../../props/palm-hat";
import { silkTassel } from "../../props/silk-tassel";
import type { TailoredLayers, TailorView } from "../../types";
import { headscarf, scarfShade } from "../../props/crow-beak-scarf";

/**
 * A Quan Họ singer's head: the palm hat tipped back over the black headscarf,
 * the head up inside it, its silk tassels at both cheeks.
 */
const HAT: Record<RedesignView, PalmHatFit> = {
  down: { at: [100, 63], across: 57, tilt: 8.6, rim: 12 },
  left: { at: [97, 62.4], across: 52, tilt: 6.4, rim: 12, lean: 9 },
  up: { at: [100, 50], across: 58, tilt: 14, rim: 11 },
};
/** Its plumes stand up behind the hat; what would come out under it is folded. */
const PLUMES_OVER: Record<RedesignView, string> = {
  down: "M-40 -60H240V54H-40Z",
  left: "M-40 -60H240V51H148L126 58H-40Z",
  up: "M-40 -60H240V50H-40Z",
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
      [110, 58],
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
export const headwear = ({ dir }: TailorView): TailoredLayers => {
  const hat = HAT[dir],
    behind = dir === "up";
  return {
    earFar: {
      keep: PLUMES_OVER[dir],
      ...(!behind && { over: (k) => palmHatUnder(k, hat) }),
    },
    head: {
      over: (k) =>
        (behind ? "" : scarfShade(k, dir, "#1d3b2a")) + headscarf(k, dir),
    },
    flame: {
      over: (k) =>
        TASSELS[dir]
          .map(([from, to], i) => silkTassel(k, `t${i}`, from, to))
          .join("") + (behind ? palmHat(k, hat) : palmHatRim(k, hat)),
    },
  };
};
