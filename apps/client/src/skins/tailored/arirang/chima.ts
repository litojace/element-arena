import { flat, line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fold } from "../folds";
import type { Kit } from "../types";
import { sideOf, type Side } from "./jeogori";

/** A chima, the full skirt of a hanbok, tied high and wide at the ground. */
const FOOT = 171;
const SKIRT: Record<Side, Drape> = {
  front: drape([
    [124, 75, 125, 5],
    [138, 71.4, 128.6, 5],
    [150, 67, 133, 6],
    [FOOT, 58, 142, 6],
  ]),
  side: drape([
    [124, 77.6, 123, 5],
    [138, 74.6, 127.6, 5],
    [150, 70.6, 132.4, 6],
    [FOOT, 61, 142.6, 6],
  ]),
};
const FOLDS = [-0.82, -0.52, -0.2, 0.16, 0.5, 0.8];
const n = (v: number) => v.toFixed(1);
/** Four petals of gold leaf (geumbak). */
export const goldLeaf = ({ x, y }: { x: number; y: number }, r: number) =>
  `M${n(x - r)} ${n(y)}Q${n(x)} ${n(y - r * 0.5)} ${n(x)} ${n(y - r)}Q${n(x)} ${n(y - r * 0.5)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y + r * 0.5)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y + r * 0.5)} ${n(x - r)} ${n(y)}Z`;
export interface Chima {
  cloth: Fabric;
  /** How far up it begins, under what is worn over it. */
  from: number;
  /** Where it ends; at the ankles if not said. */
  foot?: number;
  gold: { base: string; lit: string };
  /** Dyed or sewn on it, over its folds. */
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
export const chima = (
  k: Kit,
  dir: RedesignView,
  { cloth, from, foot = FOOT, gold, sewnOn }: Chima,
) => {
  const on = SKIRT[sideOf(dir)];
  const border =
    line(on.level(foot - 9.4) + on.level(foot - 3), gold.base, 1.3) +
    flat(
      Array.from({ length: 9 }, (_, i) =>
        goldLeaf(on.spot(-0.9 + i * 0.225, foot - 6.2), 2.5),
      ).join(""),
      gold.lit,
    );
  return k.form(
    on.band(from, foot),
    clothFill(k, "skirt", cloth, [62, 146, 138, 164]),
    FOLDS.map((u, i) =>
      fold(k, `s${i}`, on.down(u, from + 4, foot + 5), u < 0 ? -6 : 6, cloth, {
        depth: 0.62,
      }),
    ).join("") +
      (sewnOn?.(k, on, dir) ?? "") +
      border,
  );
};
