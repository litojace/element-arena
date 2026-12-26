import type { Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import { closedOn, hangingFrom, type ClosedPaw } from "../closed-paw";
import type { Kit, TailoredLayers } from "../types";

/** A paw that carries something by a hoop, which hangs straight from it. */
export interface OnHoop {
  /** The top of the hoop, and the wrist, up under the cuff. */
  hoop: Pt;
  wrist: Pt;
}
/** The same place from behind, where the picture turns round whole. */
const turned = ({ hoop, wrist }: OnHoop): OnHoop => ({
  hoop: [200 - hoop[0], hoop[1]],
  wrist: [200 - wrist[0], wrist[1]],
});
export const onHoop = (
  dir: RedesignView,
  { down, left }: Record<"down" | "left", OnHoop>,
  { fur }: Pick<ClosedPaw, "fur">,
  held: (k: Kit, at: Pt) => string,
): TailoredLayers => {
  const { hoop, wrist } =
      dir === "up" ? turned(down) : dir === "left" ? left : down,
    whose = { dir, arm: dir === "up" ? "armR" : "armL" } as const;
  return {
    [whose.arm]: closedOn(
      whose,
      { fur, at: hoop, lean: hangingFrom(whose), wrist },
      (k) => heldUp(held(k, hoop)),
    ),
  };
};
