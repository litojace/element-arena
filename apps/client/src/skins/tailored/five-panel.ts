import { dot, line, smooth, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { clothFill, type Fabric } from "./fabric";
import { seam } from "./folds";
import type { Kit } from "./types";

/**
 * What every man's five-panel gown (áo ngũ thân) has, whatever cloth and length
 * it is cut in: a low stand collar, a front that crosses to the wearer's right
 * and closes there, and five buttons, one at the collar's foot, one on the
 * crossing and three down the side.
 */
/**
 * The collar, and from in front what is worn under it standing a little past
 * it. In profile a hood lifts off the neck, so there it reaches higher.
 */
export const standCollar = (
  k: Kit,
  cloth: Fabric,
  under: Fabric,
  side: boolean,
) => {
  const [l, r, top] = side ? [84, 114, 98] : [85, 115, 113],
    mid = (l + r) / 2,
    lip = `M${l} ${top}Q${mid} ${top + 9} ${r} ${top}`;
  return k.form(
    `${lip}L${r + 1.6} 121Q${mid} 131 ${l - 1.6} 121Z`,
    clothFill(k, "collar", cloth, [l, 114, r, 122]),
    side ? "" : line(lip, under.deep, 8) + line(lip, under.base, 6.6),
  );
};
/** From the collar's foot out to the armpit, then down the side. */
const CLOSING: readonly Pt[] = [
  [100, 127.6],
  [92, 133],
  [80.6, 137.6],
  [71.6, 142],
];
/** The edge of the panel that lies on top, down to where the slit begins. */
export const placket = (cloth: Fabric) =>
  seam(CLOSING, cloth, 1.6) +
  line(smooth(CLOSING, false), cloth.light, 0.7, 0.6);

const BUTTONS: Record<RedesignView, readonly Pt[]> = {
  down: [
    [100, 128],
    [86.6, 135.4],
    [72.6, 141.4],
    [69, 149],
    [64.4, 154.6],
  ],
  left: [
    [84, 126],
    [80.6, 134],
  ],
  up: [],
};
interface ButtonTones {
  metal: string;
  ink: string;
  /** The shade it throws on the cloth. */
  shade: string;
}
/** The buttons that show in a view; `places` for a gown whose side lies elsewhere. */
export const buttons = (
  dir: RedesignView,
  { metal, ink, shade }: ButtonTones,
  places = BUTTONS[dir],
) =>
  places
    .map(
      ([x, y]) =>
        dot(x + 0.5, y + 0.9, 2.4, 2.4, shade, 0.8) +
        dot(x, y, 2.3, 2.3, ink) +
        dot(x, y, 1.7, 1.7, metal) +
        dot(x - 0.5, y - 0.6, 0.7, 0.7, "#ffffff", 0.95),
    )
    .join("");
