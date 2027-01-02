import { smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { bodice } from "../bodice";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold, headShade, seam } from "../folds";
import type { Kit } from "../types";

/**
 * The upper garments of this collection on the body most champions share: a
 * shirt, a smock, a jacket are the same few cuts, each in its own cloth and
 * with its own things sewn on.
 */
export type Side = "front" | "side";
export const sideOf = (dir: RedesignView): Side =>
  dir === "left" ? "side" : "front";
export interface Cut {
  shape: Record<Side, string>;
  on: Record<Side, Drape>;
  /** How far down its hem hangs at the sides. */
  hem: number;
}
/** To the hips, over trousers. */
export const SHIRT: Cut = {
  shape: {
    front:
      "M85 107Q78 112 74 120.6Q70 132 69 145Q68 152 66.6 157Q83 162.4 100 162.4Q117 162.4 133.4 157Q132 152 131 145Q130 132 126 120.6Q122 112 115 107Z",
    side: "M88 107Q81 112 77 121.6Q73 134 72 145Q70.6 152 69 157Q85 162.4 101 162.4Q118 162.4 134 156.6Q131.6 152 130.6 145Q129.6 130 123 120.6Q119 112 112 107Z",
  },
  on: {
    front: drape([
      [110, 80, 120, 4],
      [121, 74, 126, 5],
      [145, 69, 131, 6],
      [157, 66.6, 133.4, 5.4],
    ]),
    side: drape([
      [110, 82, 116, 4],
      [121, 77, 123.2, 5],
      [145, 72, 130.6, 6],
      [157, 69, 134, 5.4],
    ]),
  },
  hem: 157,
};
/** Where its hem hangs behind (`overTail`): at the sides, in the middle. */
export const SHIRT_HEM = [SHIRT.hem, 162.4] as const;
/** Down to the ankles: a smock, a gown. */
export const GOWN: Cut = {
  shape: {
    front:
      "M84 106Q77 112 74 121Q70 132 69 142Q67 154 63.6 164.4Q82 169.8 100 169.8Q118 169.8 136.4 164.4Q133 154 131 142Q130 132 126 121Q123 112 116 106Z",
    side: "M86 106Q80 112 76.4 121.6Q72.8 132 72 142Q69.6 154 67 164.2Q84 169.8 101 169.8Q120 169.8 137.4 164Q134 154 131 142Q129.6 131 123 120.6Q119 112 113 106Z",
  },
  on: {
    front: drape([
      [108, 80, 120, 4],
      [121, 74, 126, 5],
      [142, 69, 131, 6],
      [164.4, 63.6, 136.4, 5.4],
    ]),
    side: drape([
      [108, 83, 116, 4],
      [121, 76.4, 123, 5],
      [142, 72, 131, 6],
      [164, 67, 137.4, 5.6],
    ]),
  },
  hem: 164.4,
};
/** Tucked in at the waist, under a skirt's sash. */
export const BLOUSE: Cut = {
  shape: {
    front:
      "M84 106Q77 112 74 121Q70 132 69 143Q83 149 100 149Q117 149 131 143Q130 132 126 121Q123 112 116 106Z",
    side: "M86 106Q80 112 76.4 121.6Q72.8 132 72 143Q86 149 101 149Q117 149 131 143Q129.6 131 123 120.6Q119 112 113 106Z",
  },
  on: GOWN.on,
  hem: 143,
};
export interface Garment {
  cut: Cut;
  cloth: Fabric;
  ink: string;
  /** How far down the head shades it. */
  shade?: readonly [number, number];
  /** Where it folds: how far round, from which height, and how wide. */
  folds?: readonly (readonly [round: number, from: number, wide: number])[];
  /** Woven in it, under its folds; and sewn on it, over them. */
  woven?: (k: Kit, on: Drape, dir: RedesignView) => string;
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** A seam down the back. */
  backSeam?: boolean;
}
const FOLDS: NonNullable<Garment["folds"]> = [
  [-0.62, 136, 7],
  [0.3, 146, 5],
  [0.64, 132, 7],
];
export const garment = (
  k: Kit,
  dir: RedesignView,
  {
    cut,
    cloth,
    ink,
    shade = [112, 130],
    folds = FOLDS,
    woven,
    sewnOn,
    backSeam = false,
  }: Garment,
) => {
  const side = sideOf(dir),
    on = cut.on[side],
    shape = cut.shape[side],
    end = cut.hem + 6;
  const fill = clothFill(k, "garment", cloth, [70, 122, 132, 148]),
    run = (u: number, from: number): Pt[] => on.down(u, from, end);
  const cloths =
    (woven?.(k, on, dir) ?? "") +
    folds
      .map(([u, from, wide], i) =>
        fold(k, `g${i}`, run(u, from), wide, cloth, { depth: 0.6 }),
      )
      .join("") +
    fading(k, "gfar", run(0.99, 114), 12, cloth.deep, 0.55, true);
  const worn =
    (backSeam && dir === "up" ? seam(run(0, 112), cloth, 1.2) : "") +
    (sewnOn?.(k, on, dir) ?? "");
  // In profile the near arm covers the shoulder: the outline runs on up.
  return side === "side"
    ? k.form(shape, fill, cloths + worn + headShade(k, cloth, shade), {
        outline: shape.replace(/Z$/, ""),
      })
    : bodice(k, shape, fill, cloths, {
        fabric: cloth,
        ink,
        shade,
        sewnOn: worn,
      });
};
/** A line down it, `u` round. */
export const downAt = (on: Drape, u: number, from: number, to: number) =>
  smooth(on.down(u, from, to), false);
