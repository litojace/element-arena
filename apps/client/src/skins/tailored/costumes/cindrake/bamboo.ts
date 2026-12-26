import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn, gripOn, type ClosedPaw } from "../../closed-paw";
import { goldenBamboo, type BambooPlace } from "../../props/golden-bamboo";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { INK } from "./armor";

/** The bamboo, held clear of cheek and feet in the paw that never casts. */
const PLACE: Record<
  RedesignView,
  BambooPlace & Pick<ClosedPaw, "wrist" | "forearm">
> = {
  down: {
    foot: [62, 157],
    top: [12, 68],
    half: 5,
    wrist: [66, 143],
    forearm: "M46 100L93 147H20V100Z",
  },
  left: {
    foot: [66, 158],
    top: [6, 72],
    half: 5,
    wrist: [73, 145],
    forearm: "M20 105L104 149H20Z",
  },
  up: {
    foot: [138, 157],
    top: [188, 68],
    half: 5,
    // It shows no bracer from behind: the whole forearm comes with the hand.
    wrist: [128.6, 128],
  },
};
/** The paw that holds it, and where it closes, up from the culm's foot. */
const PAW = {
    fur: { lit: "#c4b880", mid: "#c0c48c", deep: "#8f9663", ink: INK },
    claws: "#f7e8bd",
    size: 1.2,
  },
  GRIP = 0.12;
export const bamboo = ({ dir, arms, small }: TailorView): TailoredLayers => {
  // The paw round it never rises (free-paw.ts `heldUp`).
  if (arms === "raised") return {};
  const { wrist, forearm, ...place } = PLACE[dir],
    // The same paw from behind, where it is on the viewer's right.
    arm = dir === "up" ? "armR" : "armL";
  return {
    [arm]: closedOn(
      { dir, arm },
      { ...PAW, ...gripOn(place.foot, place.top, GRIP), wrist, forearm },
      (k: Kit) =>
        heldUp(slungProp("bamboo", goldenBamboo(k, { ...place, small }))),
    ),
  };
};
