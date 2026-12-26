import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { longStaff } from "../../props/long-staff";
import type { TailoredLayers, TailorView } from "../../types";

/** The staff Vovinam trains with, upright in its paw, level when it runs. */
const HELD: Record<RedesignView, { foot: Pt; tip: Pt; grip: number }> = {
  down: { foot: [133, 178], tip: [170, 76], grip: 0.27 },
  left: { foot: [146, 166], tip: [30, 128], grip: 0.32 },
  up: { foot: [67, 178], tip: [30, 76], grip: 0.27 },
};
export const staff = ({ dir }: TailorView): TailoredLayers => ({
  [dir === "up" ? "armL" : "armR"]: {
    under: () => {
      const { foot, tip, grip } = HELD[dir];
      return longStaff(foot, tip, grip);
    },
  },
});
