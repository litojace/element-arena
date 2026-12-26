import type { Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { bodice } from "./bodice";
import type { Drape } from "./drape";
import { clothFill, type Fabric } from "./fabric";
import { buttons, placket, standCollar } from "./five-panel";
import { fading, fold, headShade, seam } from "./folds";
import type { Kit } from "./types";

/**
 * A whole five-panel gown (áo ngũ thân) from its cut: collar, closing and
 * buttons in front, the seam that joins its two back panels behind, its folds
 * and the shade of its far side. A costume says how it is cut and what is
 * woven in it.
 */
type Side = "front" | "side";
export interface GownFold {
  run: readonly Pt[];
  width: number;
  depth: number;
}
export interface FivePanelGown {
  cloth: Fabric;
  /** The tunic whose collar stands a little past the gown's. */
  under: Fabric;
  ink: string;
  /** How far down the head shades it. */
  shade: readonly [number, number];
  /** Front and back share one cut. */
  cut: Record<Side, string>;
  on: Record<Side, Drape>;
  folds: Record<Side, readonly GownFold[]>;
  /** How far down its hem is at the sides. */
  hem: number;
  /** Woven, sewn or worn on the cloth, under the shade of its far side. */
  worn: (k: Kit, on: Drape, dir: RedesignView) => string;
  closed: Parameters<typeof buttons>[1];
  /** Where its buttons are in front, if its side lies elsewhere. */
  buttonsAt?: readonly Pt[];
}
const LIT: Record<Side, readonly [number, number, number, number]> = {
  front: [68, 122, 132, 148],
  side: [70, 122, 132, 148],
};

export const fivePanelGown =
  (gown: FivePanelGown) => (k: Kit, dir: RedesignView) => {
    const { cloth, under, ink, shade, hem, closed } = gown,
      side: Side = dir === "left" ? "side" : "front",
      cut = gown.cut[side],
      on = gown.on[side];
    const fill = clothFill(k, "gown", cloth, LIT[side]),
      folds = gown.folds[side]
        .map(({ run, width, depth }, i) =>
          fold(k, `gown${i}`, run, width, cloth, { depth }),
        )
        .join("");
    const sewnOn =
      (dir === "up" ? seam(on.down(0, 112, hem), cloth, 1.3) : "") +
      gown.worn(k, on, dir) +
      fading(k, "far", on.down(0.99, 118, hem), 12, cloth.deep, 0.55, true) +
      (dir === "down" ? placket(cloth) : "");
    const body =
      side === "side"
        ? k.form(cut, fill, folds + sewnOn + headShade(k, cloth, shade), {
            outline: cut.replace(/Z$/, ""),
          })
        : bodice(k, cut, fill, folds, { fabric: cloth, ink, shade, sewnOn });
    return (
      body +
      standCollar(k, cloth, under, side === "side") +
      buttons(dir, closed, dir === "down" ? gown.buttonsAt : undefined)
    );
  };
