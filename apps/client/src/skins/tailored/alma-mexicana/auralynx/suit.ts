import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit } from "../../types";
import { BLACK, GOLD, INK, SHADE, SILVER, WHITE } from "./cloth";

/**
 * The traje de charro: a jacket (chaquetilla) that ends at the waist and stays
 * open over a white shirt, edged in galoon and closed by nothing, and trousers
 * with a row of silver clasps (botonadura) down each side.
 */
type Side = "front" | "side";
const CUT: Record<Side, string> = {
  front:
    "M86 108Q79 112 74.6 120.6Q70.6 132 70 145Q69.4 150 68.6 154Q84 159 100 159Q116 159 131.4 154Q130.6 150 130 145Q129.4 132 125.4 120.6Q121 112 114 108Z",
  side: "M90 108Q81 112 77 121.6Q73.4 134 73 145Q72 150 71 154Q86 159 101 159Q117 159 131.4 153.6Q130 149 129 145Q128 130 122.6 120.6Q118.6 112 112 108Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 80, 120, 4],
    [122, 74, 126, 5],
    [154, 68.6, 131.4, 5],
  ]),
  side: drape([
    [112, 82, 117, 4],
    [122, 77, 123.2, 5],
    [154, 71, 131.4, 5],
  ]),
};
/** The open front: how far round each edge is, at the neck and at the waist. */
const OPEN: Record<Side, readonly [readonly Pt[], readonly Pt[]]> = {
  front: [
    [
      [91, 106],
      [87, 126],
      [84, 142],
      [79, 162],
    ],
    [
      [109, 106],
      [113, 126],
      [116, 142],
      [121, 162],
    ],
  ],
  side: [
    [
      [82, 106],
      [78, 126],
      [76, 142],
      [70, 162],
    ],
    [
      [94, 106],
      [93, 126],
      [94, 142],
      [98, 162],
    ],
  ],
};
/** A silver clasp: two bosses joined by a short chain. */
const clasp = (size = 1) =>
  line(`M${-2.6 * size} 0H${2.6 * size}`, SILVER.deep, 2.2) +
  [-2.6, 2.6]
    .map(
      (x) =>
        dot(x * size, 0, 2.5 * size, 2.5 * size, SILVER.deep) +
        dot(x * size, -0.2, 1.8 * size, 1.8 * size, SILVER.base) +
        dot((x - 0.6) * size, -0.8, 0.7 * size, 0.7 * size, "#ffffff"),
    )
    .join("");
const shirt = (k: Kit, view: Side) => {
  const [left, right] = OPEN[view];
  const d = `${smooth(left, false)}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
  const middle = (left[1][0] + right[1][0]) / 2;
  return (
    flat(d, clothFill(k, "shirt", WHITE, [left[2][0], 126, right[2][0], 132])) +
    line(
      `M${middle} 118Q${middle - 0.6} 140 ${middle - 1} 160M${middle - 5} 124V160M${middle + 5} 124V160`,
      WHITE.deep,
      0.9,
      0.7,
    ) +
    [left, right]
      .map((edge) => {
        const run = smooth(edge, false);
        return (
          line(run, BLACK.deep, 6.4, 0.6) +
          line(run, GOLD.deep, 4.4) +
          line(run, GOLD.base, 3) +
          line(run, GOLD.light, 0.8)
        );
      })
      .join("")
  );
};
/** Galoon scrolls, as on the hat. */
const GRECA =
  "M-9 0Q-6 -5.4 -2 -2.6Q0 0 -2.4 1.4Q-4.6 1.4 -4 -.6M9 0Q6 -5.4 2 -2.6Q0 0 2.4 1.4Q4.6 1.4 4 -.6M0 -2V-8M-3 -6Q0 -4 0 -2Q0 -4 3 -6";
const greca = line(GRECA, GOLD.deep, 2.6) + line(GRECA, GOLD.base, 1.5);
const hemOf = (on: Drape) => {
  const d = on.level(152.4);
  return (
    line(d, BLACK.deep, 6.4, 0.6) +
    line(d, GOLD.deep, 4.4) +
    line(d, GOLD.base, 3) +
    line(d, GOLD.light, 0.8)
  );
};
/** The belt (cinto piteado): tan leather worked in agave thread. */
const belt = (view: Side) => {
  const on = ROUND[view],
    d = on.level(156, -0.84, 0.84);
  return (
    line(d, INK, 7.4) +
    line(d, "#9a5a2c", 5.4) +
    `<path d="${d}" fill="none" stroke="#ffe9bd" stroke-width="2" stroke-dasharray="1.4 2.6" stroke-linecap="round"/>`
  );
};
/** The clasps down the outside of each leg, on a strip of galoon. */
const botonadura = (view: Side) =>
  // In profile only the near leg shows its outer side.
  (view === "front" ? [76.4, 123.6] : [114])
    .map(
      (x) =>
        line(`M${x} 158V170.4`, GOLD.deep, 3.6) +
        line(`M${x} 158V170.4`, GOLD.base, 2) +
        [163, 168.6]
          .map((y) => `<g transform="translate(${x} ${y})">${clasp(0.92)}</g>`)
          .join(""),
    )
    .join("");
export const suit = (k: Kit, dir: RedesignView) => {
  const view: Side = dir === "left" ? "side" : "front",
    cut = CUT[view],
    on = ROUND[view];
  const folds =
    fold(k, "a", on.down(0.72, 126, 150), 7, BLACK, { depth: 0.6 }) +
    (dir === "up"
      ? fold(k, "b", on.down(-0.7, 128, 152), 7, BLACK, { depth: 0.6 })
      : "") +
    fading(k, "far", on.down(0.99, 114, 156), 11, BLACK.deep, 0.55, true) +
    line(smooth(on.down(-0.93, 124, 150), false), BLACK.light, 1.3, 0.7);
  const sewnOn =
    (dir === "up"
      ? seam(on.along(126, -0.96, 0.96), BLACK, 1.2) +
        sewn(greca, on.spot(0, 140), 1.5)
      : shirt(k, view) +
        (view === "front"
          ? [-0.74, 0.74]
              .map((u) => sewn(greca, on.spot(u, 146), 0.66))
              .join("")
          : sewn(greca, on.spot(0.5, 146), 0.8))) + hemOf(on);
  const fill = clothFill(k, "jacket", BLACK, [72, 122, 131, 146]);
  return (
    seatOf(k, dir, BLACK) +
    botonadura(view) +
    belt(view) +
    (view === "side"
      ? k.form(cut, fill, folds + sewnOn + headShade(k, BLACK, SHADE))
      : bodice(k, cut, fill, folds, {
          fabric: BLACK,
          ink: INK,
          sewnOn,
          shade: SHADE,
        }))
  );
};

export const trousers = (dir: RedesignView) => trousersOf(dir, BLACK);
