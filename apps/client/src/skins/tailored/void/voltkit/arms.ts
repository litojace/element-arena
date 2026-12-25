import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { lames, type Lame } from "../../armor/limbs";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Sewn } from "../../armhole";
import type { TailoredLayer, TailoredLayers, TailorView } from "../../types";
import { glaive } from "./glaive";
import { INK, QUILT, STORM } from "./steel";

/** The quilted sleeve under the plate. */
const SLEEVE: SleeveCut = { fabric: QUILT, ink: INK, ease: [1.6, 1.6, 1.4] };
/** Upper arm, elbow, and a bracer that flares over the paw. */
const PLATES: readonly Lame[] = [
  { from: 0.24, to: 0.42, ease: [2.2, 2.8] },
  { from: 0.38, to: 0.54, ease: [3, 3.6], rivet: true },
  { from: 0.5, to: 0.8, ease: [2, 3.6] },
];
type Arm = Pick<RestingArm, "spine" | "wrist">;
const armored = (name: string, arm: Arm, sewn: Sewn): TailoredLayer => {
  const coat = sleeved(name, arm, SLEEVE, sewn);
  return {
    ...coat,
    over: (k) => coat.over!(k) + lames(k, `${name}p`, arm.spine, PLATES, STORM),
  };
};
const POSE = ARM_POSES.voltkit;
const raised = (way: 1 | -1) =>
  raisedArm(
    [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
    0,
    way,
    4,
  );

/** The paw it casts less with holds the glaive, and stays low (`heldUp`). */
export const arms = (view: TailorView): TailoredLayers => {
  const isRaised = view.arms === "raised";
  const armed = (layer: TailoredLayer): TailoredLayer => ({
    ...layer,
    under: glaive(view),
  });
  if (view.dir === "left")
    return {
      armR: armored(
        "near",
        isRaised ? raisedArm([105, 126], 38) : POSE.side,
        "across",
      ),
      ...(!isRaised && { armL: armed(armored("far", POSE.far, "under")) }),
    };
  const right = armored("r", isRaised ? raised(1) : POSE.front, "under"),
    left = armored("l", isRaised ? raised(-1) : otherArm(POSE.front), "under");
  // From behind, that paw is on the other side of the picture.
  return view.dir === "up"
    ? { armR: armed(armored("r", POSE.front, "under")), armL: left }
    : { armR: right, armL: armed(armored("l", otherArm(POSE.front), "under")) };
};
