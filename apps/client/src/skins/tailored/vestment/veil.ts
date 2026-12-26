import type { Pt } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import { fold, hem } from "../folds";
import type { Kit } from "../types";

/**
 * A short veil of silk from a crown to the nape: behind the cheek in profile,
 * over the whole head from behind. Nobody sees it from the front.
 */
const CUT = {
  left: "M106 68Q128 68 140 80Q149.6 94 148.6 108Q149 116 152 123Q142 129 132 125.6Q122 130 113 124Q117 108 114 94Q110 78 106 68Z",
  up: "M58 78Q100 62 142 78Q150 92 150 108Q150 117 153.4 124Q144 131 133 127Q122 133 111 128.6Q100 134 89 128.6Q78 133 67 127Q56 131 46.6 124Q50 117 50 108Q50 92 58 78Z",
};
const HEM = {
  left: "M152 123Q142 129 132 125.6Q122 130 113 124",
  up: "M153.4 124Q144 131 133 127Q122 133 111 128.6Q100 134 89 128.6Q78 133 67 127Q56 131 46.6 124",
};
const FOLDS: Record<keyof typeof CUT, readonly (readonly Pt[])[]> = {
  left: [
    [
      [118, 74],
      [126, 98],
      [124, 128],
    ],
    [
      [130, 76],
      [141, 98],
      [142, 128],
    ],
  ],
  up: [64, 82, 118, 136].map((x) => [
    [100 + (x - 100) * 0.8, 76],
    [x, 100],
    [x, 130],
  ]),
};
interface VeilLook {
  silk: Fabric;
  /** Its hem's color, and the light in its thread. */
  edge: string;
  light: string;
  /** Embroidered down the back, seen from behind. */
  worked?: string;
}
export const veil = (
  k: Kit,
  dir: keyof typeof CUT,
  { silk, edge, light, worked = "" }: VeilLook,
) =>
  k.form(
    CUT[dir],
    clothFill(k, "veil", silk, [54, 78, 148, 120]),
    FOLDS[dir]
      .map((run, i) => fold(k, `v${i}`, run, 9, silk, { depth: 0.7 }))
      .join("") +
      hem(HEM[dir], silk, edge, light, 3.4) +
      (dir === "up" ? worked : ""),
  );
