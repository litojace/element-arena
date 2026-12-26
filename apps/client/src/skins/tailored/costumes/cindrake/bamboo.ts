import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { goldenBamboo, type BambooPlace } from "../../props/golden-bamboo";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/** The bamboo, held clear of cheek and feet in the paw that never casts. */
const PLACE: Record<RedesignView, BambooPlace> = {
  down: { foot: [62, 157], top: [12, 68], half: 5 },
  left: { foot: [66, 158], top: [6, 72], half: 5 },
  up: { foot: [138, 157], top: [188, 68], half: 5 },
};
export const bamboo = ({ dir, arms, small }: TailorView): TailoredLayers =>
  // The paw round it never rises (free-paw.ts `heldUp`).
  arms === "raised"
    ? {}
    : {
        // The same paw from behind, where it is on the viewer's right.
        [dir === "up" ? "armR" : "armL"]: {
          under: (k: Kit) =>
            heldUp(
              slungProp("bamboo", goldenBamboo(k, { ...PLACE[dir], small })),
            ),
        },
      };
