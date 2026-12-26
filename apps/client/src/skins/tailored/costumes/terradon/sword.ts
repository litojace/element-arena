import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heavenSword } from "../../props/heaven-sword";
import type { TailoredLayers, TailorView } from "../../types";

/** The sword it came up from the lake for, upright in its paw. */
const HELD: Record<RedesignView, { foot: Pt; tip: Pt }> = {
  down: { foot: [132, 167.6], tip: [186, 85] },
  left: { foot: [104, 164], tip: [16, 122] },
  up: { foot: [68, 167.6], tip: [14, 85] },
};
export const sword = ({ dir }: TailorView): TailoredLayers => ({
  [dir === "up" ? "armL" : "armR"]: {
    under: (k: never) => heavenSword(k, HELD[dir].foot, HELD[dir].tip),
  },
});
