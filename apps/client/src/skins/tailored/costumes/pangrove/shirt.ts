import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, hem, seam } from "../../folds";
import type { Kit } from "../../types";
import type { Pt } from "../../../../champion-redesign/kit";
import { sewnLotus } from "./embroidery";
import { INK, PEARL, PINK, SHADE } from "./cloth";

/**
 * The áo bà ba of the Mekong delta: round neck, no collar, buttoned down the
 * middle, taken in at the waist and open a little way up both hips.
 */
type View = "front" | "side";
const CUT: Record<View, string> = {
  front:
    "M88 108Q79 112 75 120.6Q72.6 130 73.6 140Q72 151 65.4 161.4Q82 168 100 168Q118 168 134.6 161.4Q128 151 126.4 140Q127.4 130 125 120.6Q121 112 112 108Z",
  side: "M90 108Q81 112 77.4 121.6Q74.8 131 75.8 140.6Q74.4 151 68.4 161.6Q84 168.4 100.6 168.4Q117.6 168.2 133.8 161Q127.6 151 126 140.6Q126.4 130 122.6 120.6Q118.6 112 112 108Z",
};
/** The back's hem past the front's, seen through the slits. */
const BEHIND: Record<View, string> = {
  front:
    "M73 150Q70 158 62.6 164.4Q82 170.4 100 170.4Q118 170.4 137.4 164.4Q130 158 127 150Z",
  side: "M76 150Q72 158 65.6 164.4Q84 170.4 101 170.4Q119 170.2 136.6 163.4Q130 157 127 150Z",
};
const ROUND: Record<View, Drape> = {
  front: drape([
    [112, 80, 120, 4],
    [122, 74.6, 125.4, 5],
    [140, 73.6, 126.4, 6],
    [161.4, 65.4, 134.6, 6.6],
  ]),
  side: drape([
    [112, 82, 117, 4],
    [122, 77.4, 123.2, 5],
    [140, 75.8, 126, 6],
    [161.4, 68.4, 133.8, 6.8],
  ]),
};
type Folds = readonly (readonly [readonly Pt[], number, number])[];
/** From the waist, where it is taken in, out to the hem. */
const FOLDS: Record<View, Folds> = {
  front: [
    [
      [
        [77, 126],
        [83, 139],
        [80, 167],
      ],
      7,
      0.6,
    ],
    [
      [
        [121, 126],
        [115.6, 140],
        [121, 167],
      ],
      7,
      0.5,
    ],
  ],
  side: [
    [
      [
        [116, 128],
        [112, 142],
        [118, 167],
      ],
      8,
      0.65,
    ],
    [
      [
        [104, 147],
        [103, 157],
        [104, 170],
      ],
      6,
      0.45,
    ],
  ],
};
const button = ([x, y]: Pt) =>
  dot(x + 0.6, y + 0.9, 2.3, 2.3, PINK.deep, 0.7) +
  dot(x, y, 2.2, 2.2, PINK.deep) +
  dot(x - 0.1, y - 0.1, 1.7, 1.7, PEARL) +
  dot(x - 0.5, y - 0.6, 0.6, 0.6, "#ffffff");
const BUTTONS = [134, 143, 152] as const;

/** Down the middle, which profile turns away. */
const closing = (on: Drape, view: View) => {
  const u = view === "side" ? -0.52 : 0;
  return (
    seam(on.down(u, 112, 162), PINK, 1.4) +
    BUTTONS.map((v) => {
      const { x, y } = on.spot(u + 0.03, v);
      return button([x, y]);
    }).join("")
  );
};
export const shirt = (k: Kit, dir: RedesignView) => {
  const view: View = dir === "left" ? "side" : "front",
    cut = CUT[view],
    on = ROUND[view];
  const behind = k.form(
    BEHIND[view],
    clothFill(k, "behind", PINK, [66, 160, 136, 168]),
    line(on.level(162), PINK.deep, 7, 0.6),
  );
  const fill = clothFill(k, "shirt", PINK, [72, 122, 131, 146]),
    folds =
      FOLDS[view]
        .map(([points, width, depth], i) =>
          fold(k, `f${i}`, points, width, PINK, { depth }),
        )
        .join("") +
      fading(k, "far", on.down(0.99, 114, 166), 12, PINK.deep, 0.55, true),
    sewnOn =
      hem(on.level(161), PINK, PINK.base, PINK.light, 1.8) +
      (dir === "up"
        ? seam(on.along(125, -0.96, 0.96), PINK, 1.2)
        : closing(on, view) +
          sewn(
            sewnLotus(),
            on.spot(view === "side" ? 0.42 : 0.44, 152),
            view === "side" ? 0.95 : 1.1,
          ));
  return (
    behind +
    (view === "side"
      ? k.form(cut, fill, folds + sewnOn + headShade(k, PINK, SHADE))
      : bodice(k, cut, fill, folds, {
          fabric: PINK,
          ink: INK,
          sewnOn,
          shade: SHADE,
        }))
  );
};
