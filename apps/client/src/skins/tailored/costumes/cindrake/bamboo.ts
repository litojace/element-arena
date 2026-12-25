import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { goldenBamboo, type BambooPlace } from "../../props/golden-bamboo";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/** The bamboo, stood on the ground beside it in the paw that never casts. */
const PLACE: Record<RedesignView, BambooPlace> = {
  down: { root: [63, 160], top: [18, 70], half: 5 },
  left: { root: [68, 160], top: [17, 70], half: 5 },
  up: { root: [137, 160], top: [182, 70], half: 5 },
};
export const bamboo = ({ dir, small }: TailorView): TailoredLayers => ({
  // The same paw from behind, where it is on the viewer's right (free-paw.ts).
  [dir === "up" ? "armR" : "armL"]: {
    under: (k: Kit) => heldUp(goldenBamboo(k, { ...PLACE[dir], small })),
  },
});
