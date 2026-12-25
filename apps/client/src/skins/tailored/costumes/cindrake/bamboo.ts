import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { goldenBamboo, type BambooPlace } from "../../props/golden-bamboo";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/** The bamboo, stood on the ground beside it in the paw that never casts. */
const PLACE: Record<RedesignView, BambooPlace> = {
  down: { root: [73, 170], top: [28, 66], half: 5 },
  left: { root: [75, 170], top: [24, 66], half: 5 },
  up: { root: [127, 170], top: [172, 66], half: 5 },
};
export const bamboo = ({ dir, small }: TailorView): TailoredLayers => ({
  // The same paw from behind, where it is on the viewer's right (free-paw.ts).
  [dir === "up" ? "armR" : "armL"]: {
    under: (k: Kit) =>
      heldUp(slungProp("bamboo", goldenBamboo(k, { ...PLACE[dir], small }))),
  },
});
