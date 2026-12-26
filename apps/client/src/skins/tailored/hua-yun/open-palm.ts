import { line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import type { ClosedPaw } from "../closed-paw";
import type { Kit, TailoredLayers } from "../types";

/**
 * A paw held out flat, palm up, with something resting on it: a bowl, a ball,
 * a little figure. The palm is cupped under the thing, the thumb laid on its
 * near side.
 */
export interface OnPalm {
  /** Where the thing stands: the middle of the palm. */
  palm: Pt;
  /** The wrist, up under the cuff. */
  wrist: Pt;
  /** 1 where the arm comes from the viewer's right. */
  from: 1 | -1;
}
const n = (v: number) => +v.toFixed(1);
const hand = (
  k: Kit,
  { palm: [x, y], wrist: [wx, wy], from }: OnPalm,
  fur: ClosedPaw["fur"],
) => {
  const p = (dx: number, dy: number) => `${n(x + dx * from)} ${n(y + dy)}`,
    w = (dx: number) => `${n(wx + dx * from)} ${wy}`;
  return (
    k.form(
      `M${w(-5.6)}L${w(6.6)}Q${p(12.6, 1)} ${p(9, 5.6)}Q${p(5, 9.4)} ${p(-2, 8.8)}Q${p(-9.6, 8)} ${p(-10.6, 2.6)}Q${p(-10.6, -1)} ${p(-6.6, -0.4)}Q${p(-1, 1.6)} ${p(3, -0.6)}Z`,
      k.linear(
        "palm",
        [n(x), n(y - 8), n(x), n(y + 9)],
        [
          [0, fur.lit],
          [0.55, fur.mid],
          [1, fur.deep],
        ],
      ),
      "",
    ) +
    // The fingers lie side by side under it.
    line(`M${p(-6.4, 4.4)}Q${p(-2.4, 6.4)} ${p(1.6, 5.4)}`, fur.deep, 1.3, 0.9)
  );
};
const thumb = (
  k: Kit,
  { palm: [x, y], from }: OnPalm,
  fur: ClosedPaw["fur"],
) => {
  const p = (dx: number, dy: number) => `${n(x + dx * from)} ${n(y + dy)}`;
  return k.form(
    `M${p(9.4, 2.4)}Q${p(5, 3)} ${p(4, -1)}Q${p(3.6, -4.6)} ${p(6.4, -4.4)}Q${p(9, -3.6)} ${p(10.6, -0.6)}Z`,
    fur.mid,
    "",
    { kind: "seam" },
  );
};
/** The same place from behind, where the picture turns round whole. */
const turned = ({ palm, wrist }: OnPalm): OnPalm => ({
  palm: [200 - palm[0], palm[1]],
  wrist: [200 - wrist[0], wrist[1]],
  from: -1,
});
export const onOpenPalm = (
  dir: RedesignView,
  { down, left }: Record<"down" | "left", OnPalm>,
  fur: ClosedPaw["fur"],
  held: (k: Kit, at: Pt) => string,
): TailoredLayers => {
  const at = dir === "up" ? turned(down) : dir === "left" ? left : down;
  const layer = {
    keep: "",
    under: (k: Kit) => hand(k, at, fur),
    // From behind the thumb is on the far side of what it steadies.
    over: (k: Kit) =>
      heldUp(held(k, at.palm)) + (dir === "up" ? "" : thumb(k, at, fur)),
  };
  return dir === "up" ? { armR: layer } : { armL: layer };
};
