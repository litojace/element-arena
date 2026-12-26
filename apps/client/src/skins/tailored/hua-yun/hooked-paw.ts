import { line, path, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import type { ClosedPaw } from "../closed-paw";
import type { Kit, TailoredLayers } from "../types";

/**
 * A paw that carries something by a hoop: the hand comes down behind the hoop
 * and its toes are hooked under it, so the thing hangs straight from them.
 */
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
const hand = (
  k: Kit,
  { hoop: [x, y], wrist: [wx, wy] }: OnHoop,
  fur: ClosedPaw["fur"],
) =>
  k.form(
    `M${wx - 5.6} ${wy}H${wx + 5.6}Q${x + 9.4} ${y - 5} ${x + 8} ${y + 1.4}Q${x + 5} ${y + 4.6} ${x} ${y + 4.6}Q${x - 5} ${y + 4.6} ${x - 8} ${y + 1.4}Q${x - 9.4} ${y - 5} ${wx - 5.6} ${wy}Z`,
    k.linear(
      "hookhand",
      [x, y - 9, x, y + 5],
      [
        [0, fur.lit],
        [0.5, fur.mid],
        [1, fur.deep],
      ],
    ),
    "",
  );
/** Three short toes, side by side, turned up over the hoop. */
const toes = ({ hoop: [x, y] }: OnHoop, { mid, lit }: ClosedPaw["fur"]) =>
  [-4.8, 0, 4.8]
    .map(
      (dx) =>
        path(
          `M${x + dx - 2.3} ${y + 3.4}V${y - 0.6}Q${x + dx} ${y - 4.4} ${x + dx + 2.3} ${y - 0.6}V${y + 3.4}Q${x + dx} ${y + 6.4} ${x + dx - 2.3} ${y + 3.4}Z`,
          mid,
          ' stroke-width="1.6"',
        ) + line(`M${x + dx - 0.6} ${y - 1}V${y + 2}`, lit, 1.2, 0.8),
    )
    .join("");
export const onHoop = (
  dir: RedesignView,
  { down, left }: Record<"down" | "left", OnHoop>,
  { fur }: Pick<ClosedPaw, "fur">,
  held: (k: Kit, at: Pt) => string,
): TailoredLayers => {
  const at = dir === "up" ? turned(down) : dir === "left" ? left : down;
  const layer = {
    keep: "",
    under: (k: Kit) => hand(k, at, fur),
    // From behind its toes are on the far side of the hoop.
    over: (k: Kit) =>
      heldUp(held(k, at.hoop)) + (dir === "up" ? "" : toes(at, fur)),
  };
  return dir === "up" ? { armR: layer } : { armL: layer };
};
