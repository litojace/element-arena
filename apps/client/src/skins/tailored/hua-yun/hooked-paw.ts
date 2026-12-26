import { group, line, path, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import type { ClosedPaw } from "../closed-paw";
import { handSize } from "../hand-size";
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
/** It stays low in a strike: always the resting hand's. */
const sizeOf = (k: Kit) => handSize({ ...k.wearer, arms: "rest" });
/** The same place from behind, where the picture turns round whole. */
const turned = ({ hoop, wrist }: OnHoop): OnHoop => ({
  hoop: [200 - hoop[0], hoop[1]],
  wrist: [200 - wrist[0], wrist[1]],
});
/** Its hand, drawn with the hoop's top at (0, 0). */
const hand = (
  k: Kit,
  { hoop: [x, y], wrist: [wx, wy] }: OnHoop,
  fur: ClosedPaw["fur"],
) => {
  const size = sizeOf(k),
    X = (dx: number) => (x + dx * size).toFixed(1),
    Y = (dy: number) => (y + dy * size).toFixed(1),
    W = (dx: number) => (wx + dx * size).toFixed(1);
  return k.form(
    `M${W(-5.6)} ${wy}H${W(5.6)}Q${X(9.4)} ${Y(-5)} ${X(8)} ${Y(1.4)}Q${X(5)} ${Y(4.6)} ${x} ${Y(4.6)}Q${X(-5)} ${Y(4.6)} ${X(-8)} ${Y(1.4)}Q${X(-9.4)} ${Y(-5)} ${W(-5.6)} ${wy}Z`,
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
};
/** Three short toes, side by side, turned up over the hoop. */
const toes = (k: Kit, { hoop }: OnHoop, { mid, lit }: ClosedPaw["fur"]) =>
  group(
    [-4.8, 0, 4.8]
      .map(
        (x) =>
          path(
            `M${x - 2.3} 3.4V-0.6Q${x} -4.4 ${x + 2.3} -0.6V3.4Q${x} 6.4 ${x - 2.3} 3.4Z`,
            mid,
            ' stroke-width="1.6"',
          ) + line(`M${x - 0.6} -1V2`, lit, 1.2, 0.8),
      )
      .join(""),
    `translate(${hoop.join(" ")}) scale(${sizeOf(k)})`,
  );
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
      heldUp(held(k, at.hoop)) + (dir === "up" ? "" : toes(k, at, fur)),
  };
  return dir === "up" ? { armR: layer } : { armL: layer };
};
