import { line, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { heldUp } from "../free-paw";
import type { ClosedPaw } from "./closed-paw";
import { palmShape } from "./hand-shape";
import { handSize } from "./hand-size";
import type { Kit, TailoredLayers, TailorView } from "./types";

/**
 * The paw that does not strike, held out flat with its palm up and something
 * standing on it: a bowl, a doll, a tray. No paw shows a thumb
 * (docs/costume-tailoring.md, "Held things").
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

/** The hand from its edge, its fingers side by side and cupped at their ends. */
const hand = (
  k: Kit,
  { palm, wrist }: OnPalm,
  { fur }: OpenPalm,
  inward: 1 | -1,
) => {
  const size = handSize(k.wearer);
  const p = from(palm, inward, size);
  return (
    k.form(
      palmShape(wrist, palm, size, inward),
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
/** The same place seen from behind. */
const turned = ({ palm, wrist }: OnPalm): OnPalm => ({
  palm: [200 - palm[0], palm[1]],
  wrist: [200 - wrist[0], wrist[1]],
});
/** `held` draws the thing standing at the point it is given. */
export const onOpenPalm = (
  { armsDir }: Pick<TailorView, "armsDir">,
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
      over: (k: Kit) => heldUp(held(k, place.palm)),
    },
  };
};
