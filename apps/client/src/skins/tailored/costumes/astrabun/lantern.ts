import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rabbitLantern } from "../../props/rabbit-lantern";
import { bambooRod } from "../../props/star-lantern";
import type { TailoredLayers, TailorView } from "../../types";

/** The rabbit lantern on its bamboo rod, in the paw that held the mallet. */
const FRONT = { foot: [130, 169], tip: [175, 82] } as const;
const ROD: Record<RedesignView, { foot: Pt; tip: Pt }> = {
  down: FRONT,
  left: { foot: [109, 158], tip: [30, 112] },
  // Its arm is mirrored from behind (REAR_ARMS_MIRRORED).
  up: FRONT,
};
const CORD = 5;
export const lantern = ({ dir }: TailorView): TailoredLayers => {
  const { foot, tip } = ROD[dir],
    [x, y] = tip;
  return {
    armR: {
      under: (k) =>
        bambooRod(foot, tip, 3.2) +
        line(`M${x} ${y}V${y + CORD}`, "#4a1016", 1.4) +
        rabbitLantern(k, "rabbit", {
          from: [x, y + CORD],
          size: 1.12,
          // It looks away from its bearer.
          turned: dir !== "left",
        }),
    },
  };
};
