import type { Pt } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import { fold } from "./folds";
import type { Kit } from "./types";

/**
 * A cloth that falls straight down the back: a shroud, a train. The body hides
 * it from the front, so a costume draws it in two views only: from behind on
 * the garment itself, in profile on what is on the back.
 */
export interface BackCloth {
  cloth: Fabric;
  /** Its outline in each view. */
  cut: Record<"up" | "left", string>;
  /** Laid on the cloth, over its folds: a hem, embroidery. */
  worked?: (dir: "up" | "left") => string;
}
/** Where its folds run, from the shoulders to the hem. */
const RUNS: Record<"up" | "left", readonly (readonly Pt[])[]> = {
  up: [74, 88, 112, 126].map((x) => [
    [100 + (x - 100) * 0.55, 122],
    [100 + (x - 100) * 0.85, 144],
    [x, 170],
  ]),
  left: [
    [
      [121, 122],
      [131, 142],
      [134, 168],
    ],
    [
      [127, 122],
      [140, 142],
      [148, 164],
    ],
  ],
};
export const backCloth = (
  k: Kit,
  name: string,
  dir: "up" | "left",
  { cloth, cut, worked }: BackCloth,
) =>
  k.form(
    cut[dir],
    clothFill(k, name, cloth, [60, 124, 144, 162]),
    RUNS[dir]
      .map((run, i) => fold(k, `${name}${i}`, run, 10, cloth, { depth: 0.75 }))
      .join("") + (worked?.(dir) ?? ""),
  );
