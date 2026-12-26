import { line, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { heldUp } from "../free-paw";
import type { ClosedPaw } from "./closed-paw";
import { handSize } from "./hand-size";
import type { Kit, TailoredLayers, TailorView } from "./types";

/**
 * The paw that does not strike, held out flat with its palm up and something
 * standing on it: a bowl, a doll, a tray. With the palm up its thumb is on the
 * far side of the thing from the front and in profile; only from behind it lies
 * on the near side.
 */
export interface OnPalm {
  /** Where the thing stands: the middle of the palm. */
  palm: Pt;
  /** The wrist, up under the cuff. */
  wrist: Pt;
}
export interface OpenPalm {
  fur: ClosedPaw["fur"];
}
const n = (v: number) => +v.toFixed(1);
/** Points from the palm, `dx` toward the body: 1 where that is the viewer's right. */
const from =
  ([x, y]: Pt, inward: 1 | -1, size: number) =>
  (dx: number, dy: number) =>
    `${n(x + dx * inward * size)} ${n(y + dy * size)}`;

/** It stays low in a strike: always the resting hand's. */
const sizeOf = (k: Kit) => handSize({ ...k.wearer, arms: "rest" });
/** The hand from its edge, its fingers side by side and cupped at their ends. */
const hand = (
  k: Kit,
  { palm, wrist: [wx, wy] }: OnPalm,
  { fur }: OpenPalm,
  inward: 1 | -1,
) => {
  const size = sizeOf(k);
  const p = from(palm, inward, size),
    w = (dx: number) => `${n(wx + dx * inward * size)} ${wy}`;
  return (
    k.form(
      `M${w(-5.6)}L${w(6.6)}Q${p(12.6, 1)} ${p(9, 5.6)}Q${p(5, 9.4)} ${p(-2, 8.8)}Q${p(-9.6, 8)} ${p(-10.6, 2.6)}Q${p(-10.6, -1)} ${p(-6.6, -0.4)}Q${p(-1, 1.6)} ${p(3, -0.6)}Z`,
      k.linear(
        "palm",
        [n(palm[0]), n(palm[1] - 8), n(palm[0]), n(palm[1] + 9)],
        [
          [0, fur.lit],
          [0.55, fur.mid],
          [1, fur.deep],
        ],
      ),
      "",
    ) + line(`M${p(-7, 4)}Q${p(-3, 5.8)} ${p(1.4, 5)}`, fur.ink, 1.6, 0.5)
  );
};
const thumb = (k: Kit, { palm }: OnPalm, { fur }: OpenPalm, inward: 1 | -1) => {
  const size = sizeOf(k);
  const p = from(palm, inward, size);
  return k.form(
    `M${p(9.4, 2.4)}Q${p(5, 3)} ${p(4, -1)}Q${p(3.6, -4.6)} ${p(6.4, -4.4)}Q${p(9, -3.6)} ${p(10.6, -0.6)}Z`,
    fur.mid,
    "",
    { kind: "seam" },
  );
};
/** The same place seen from behind. */
const turned = ({ palm, wrist }: OnPalm): OnPalm => ({
  palm: [200 - palm[0], palm[1]],
  wrist: [200 - wrist[0], wrist[1]],
});
/** `held` draws the thing standing at the point it is given. */
export const onOpenPalm = (
  { dir, armsDir }: Pick<TailorView, "dir" | "armsDir">,
  places: Record<Exclude<RedesignView, "up">, OnPalm>,
  paw: OpenPalm,
  held: (k: Kit, at: Pt) => string,
): TailoredLayers => {
  const behind = armsDir === "up",
    place = behind ? turned(places.down) : places[armsDir],
    inward = behind ? -1 : 1;
  return {
    [behind ? "armR" : "armL"]: {
      keep: "",
      under: (k: Kit) => hand(k, place, paw, inward),
      over: (k: Kit) =>
        heldUp(held(k, place.palm)) +
        (dir === "up" ? thumb(k, place, paw, inward) : ""),
    },
  };
};
