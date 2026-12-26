import type { Pt } from "../../../../champion-redesign/kit";
import type {
  ArmPose,
  RedesignView,
} from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { heavenSword } from "../../props/heaven-sword";
import type { Kit, TailoredLayers, TailorView } from "../../types";

interface Place {
  /** The end of the hilt, and the point. */
  foot: Pt;
  tip: Pt;
}
/**
 * The sword it came up from the lake for, upright in its paw. A raised arm is
 * drawn hanging and then turned out to the side, or forward in profile: there
 * the blade lies level, so that it stands up again once the arm is out.
 */
const HELD: Record<RedesignView, Record<ArmPose, Place>> = {
  down: {
    rest: { foot: [132, 167.6], tip: [186, 85] },
    raised: { foot: [99, 152], tip: [193, 146] },
  },
  left: {
    rest: { foot: [104, 164], tip: [16, 122] },
    raised: { foot: [106, 153], tip: [12, 140] },
  },
  up: {
    rest: { foot: [68, 167.6], tip: [14, 85] },
    raised: { foot: [101, 152], tip: [7, 146] },
  },
};
export const sword = ({ dir, arms }: TailorView): TailoredLayers => {
  const { foot, tip } = HELD[dir][arms];
  return {
    [dir === "up" ? "armL" : "armR"]: {
      under: (k: Kit) =>
        slungProp("sword", heavenSword(k, foot, tip, arms === "raised")),
    },
  };
};
