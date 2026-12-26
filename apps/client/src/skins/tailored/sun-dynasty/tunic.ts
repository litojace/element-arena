import type { RedesignView } from "../../../champion-redesign/registry";
import { bodice } from "../bodice";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold } from "../folds";
import { HIP, sideOf, type Side } from "../hua-yun/middle-jacket";
import type { Kit } from "../types";

/**
 * A plain tunic pulled on over the head, front and back alike: two straight
 * widths of cloth sewn at the sides. The broad collar hides its neck.
 */
export interface Tunic {
  cloth: Fabric;
  ink: string;
  cut?: typeof HIP;
  /** Its foot at the sides, on its drape. */
  foot?: number;
  shade?: readonly [number, number];
  /** Woven or sewn on, under the shades. */
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** How deep it folds. */
  soft?: number;
}
const FOLDS: Record<Side, readonly (readonly [u: number, wide: number])[]> = {
  front: [
    [-0.66, -6],
    [-0.26, -4],
    [0.3, 4],
    [0.64, 7],
  ],
  side: [
    [-0.5, -4],
    [0.1, 5],
    [0.56, 7],
  ],
};
export const tunic = (
  k: Kit,
  dir: RedesignView,
  {
    cloth,
    ink,
    cut = HIP,
    foot = 157,
    shade = [112, 134],
    worn,
    soft = 0.55,
  }: Tunic,
) => {
  const side = sideOf(dir),
    on = cut.on[side];
  return bodice(
    k,
    cut.cut[side],
    clothFill(k, "tunic", cloth, [70, 120, 131, 148]),
    soft
      ? FOLDS[side]
          .map(([u, wide], i) =>
            fold(k, `t${i}`, on.down(u, 130, foot + 7), wide, cloth, {
              depth: soft,
            }),
          )
          .join("")
      : "",
    {
      fabric: cloth,
      ink,
      shade,
      sewnOn:
        (worn?.(k, on, dir) ?? "") +
        fading(
          k,
          "tunicfar",
          on.down(0.99, 114, foot + 6),
          12,
          cloth.deep,
          0.5,
          true,
        ),
      seam: side === "front",
    },
  );
};
