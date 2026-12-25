import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { clothFill, fabric } from "../fabric";
import { fading, fold } from "../folds";
import { flying } from "../ribbon";
import type { Kit } from "../types";

/**
 * The khăn mỏ quạ: a black square folded to a triangle and laid over the head,
 * its fold standing in a "crow's beak" over the middle of the brow, its two
 * corners taken back and tied behind the nape. It leaves the owl's whole face
 * and its green cheeks to be seen.
 */
export const SCARF = fabric("silk", "#2f2438", {
  light: "#75668c",
  deep: "#120b1a",
});

/** The fold's edge round the face: from one temple up to the beak and down. */
const FACE_EDGE: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [58, 103],
    [58.6, 89],
    [63.6, 77],
    [76, 69.4],
    [88, 68.6],
    [96, 73],
    [100, 80.4],
    [104, 73],
    [112, 68.6],
    [124, 69.4],
    [136.4, 77],
    [141.4, 89],
    [142, 103],
  ],
  left: [
    [58, 82],
    [61.6, 76],
    [69, 71.4],
    [81, 70.6],
    [93, 74.6],
    [101.4, 83.6],
    [105, 94],
    [104.6, 101],
  ],
};
const HOOD: Record<RedesignView, string> = {
  down: "Q144.6 97 144.8 90Q144.6 78 137.6 68.6Q126 51.6 100 51.6Q74 51.6 62.4 68.6Q55.4 78 55.2 90Q55.4 97 58 103Z",
  left: "Q118 108 134.6 109.6Q141.6 101 141 92Q141.6 79 134.6 68.6Q123 51.6 99 51.6Q76 51.6 63.6 68.6Q58.4 75 58 82Z",
  up: "M55.2 91Q55.4 78 62.4 68.6Q74 51.6 100 51.6Q126 51.6 137.6 68.6Q144.6 78 144.8 91Q144.4 97 142.6 101Q122 106 104 117H96Q78 106 57.4 101Q55.6 97 55.2 91Z",
};
/** How its two corners hang from the knot. */
type Corners = readonly (readonly Pt[])[];
const TAILS: Partial<Record<RedesignView, Corners>> = {
  left: [
    [
      [136, 107],
      [147, 112],
      [149, 122],
      [157, 129],
    ],
    [
      [136, 108],
      [142, 117],
      [140, 128],
      [145, 137],
    ],
  ],
  up: [
    [
      [98, 116],
      [90, 124],
      [91, 134],
      [83, 143],
    ],
    [
      [102, 116],
      [110, 125],
      [108, 136],
      [116, 146],
    ],
  ],
};
/** The knot at the nape. */
const knot = (k: Kit, x: number, y: number) =>
  k.form(
    `M${x - 6} ${y - 4}Q${x} ${y - 7.4} ${x + 6} ${y - 4}Q${x + 8} ${y} ${x + 5.4} ${y + 4.4}Q${x} ${y + 6.6} ${x - 5.4} ${y + 4.4}Q${x - 8} ${y} ${x - 6} ${y - 4}Z`,
    clothFill(k, "knot", SCARF, [x - 7, y - 5, x + 7, y + 5]),
    line(
      `M${x - 2.6} ${y - 5}Q${x - 0.6} ${y} ${x - 2.4} ${y + 5}M${x + 2.4} ${y - 5}Q${x + 1.2} ${y} ${x + 2.8} ${y + 5}`,
      SCARF.deep,
      1.1,
      0.9,
    ),
  );

/** Creases drawn to the knot, from the crown down. */
const CREASES: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [
    [
      [76, 60],
      [65, 70],
      [59.6, 86],
    ],
    [
      [124, 60],
      [135, 70],
      [140.4, 86],
    ],
  ],
  left: [
    [
      [98, 62],
      [113, 78],
      [132, 103],
    ],
    [
      [112, 58],
      [126, 76],
      [136, 100],
    ],
    [
      [106, 90],
      [116, 100],
      [132, 106],
    ],
  ],
  up: [
    [
      [70, 70],
      [80, 92],
      [97, 112],
    ],
    [
      [130, 70],
      [120, 92],
      [103, 112],
    ],
    [
      [58, 90],
      [76, 101],
      [95, 114],
    ],
    [
      [142, 90],
      [124, 101],
      [105, 114],
    ],
  ],
};

export function headscarf(
  k: Kit,
  dir: RedesignView,
  corners: Corners = TAILS[dir] ?? [],
) {
  const edge = dir === "up" ? null : FACE_EDGE[dir];
  const shape = edge ? smooth(edge, false) + HOOD[dir] : HOOD.up;
  const back = corners
    .map((run, i) => flying(k, `tail${i}`, run, [5, 10], SCARF))
    .join("");
  const creases = CREASES[dir]
    .map((run, i) =>
      fold(k, `c${i}`, run, i % 2 ? -5 : 5, SCARF, { depth: 0.75, crease: 1 }),
    )
    .join("");
  const cloth = k.form(
    shape,
    clothFill(k, "hood", SCARF, [62, 58, 142, 88]),
    creases +
      (edge
        ? // The fold's own thickness round the face.
          line(smooth(edge, false), SCARF.deep, 6.4, 0.6) +
          line(smooth(edge, false), SCARF.base, 4.6) +
          line(smooth(edge, false), SCARF.light, 1.2, 0.85)
        : ""),
  );
  const tied =
    dir === "left" ? knot(k, 136, 106) : dir === "up" ? knot(k, 100, 115) : "";
  return back + cloth + tied;
}

/** The shade the fold throws on the face under it. */
export const scarfShade = (k: Kit, dir: "down" | "left", ink: string) =>
  fading(
    k,
    "faceshade",
    FACE_EDGE[dir].slice(1, -1),
    dir === "down" ? -7 : -6,
    ink,
    0.4,
    true,
  );
