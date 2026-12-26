import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { castBand, dotted } from "./bronze-bands";
import { BRONZE, GOLD, INK, SHADE } from "./cloth";
import { belt, BELT, clasp, hanging } from "./sash";

/**
 * The dress of the woman who is the hilt of the bronze dagger from Núi Nưa,
 * two thousand years old: buttoned from the neck to the belt, a long narrow
 * skirt in bands of lines, dots and circles, and a broad sash whose ends hang
 * to the hem in front and behind. The wings stay bare.
 */
const CUT: Record<"front" | "side", string> = {
  front:
    "M84 106Q78 112 76 121Q73 132 73.6 142Q72 155 70.4 165.6Q85 170.6 100 170.6Q115 170.6 129.6 165.6Q128 155 126.4 142Q127 132 124 121Q122 112 116 106Z",
  side: "M86 106Q79 112 76 121.6Q72.6 132 73.4 142Q71.4 155 69.8 165.6Q84 170.4 100 170.4Q117 170.4 131.6 165.4Q130.4 154 129 142Q129 131 122.6 120.6Q119 112 113 106Z",
};
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 81, 119, 4],
    [121, 76, 124, 5],
    [142, 73.6, 126.4, 5.4],
    [166, 70.4, 129.6, 5],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [121, 76, 122.6, 5],
    [142, 73.4, 129, 5.4],
    [166, 69.8, 131.6, 5],
  ]),
};
const FOLDS: readonly (readonly [readonly Pt[], number, number])[] = [
  [
    [
      [80, 148],
      [79, 158],
      [78, 171],
    ],
    6,
    0.6,
  ],
  [
    [
      [117, 148],
      [118.4, 158],
      [120, 171],
    ],
    7,
    0.7,
  ],
];
const folds = (k: Kit) =>
  FOLDS.map(([points, width, depth], i) =>
    fold(k, `dress${i}`, points, width, BRONZE, { depth }),
  ).join("");
/** Close-set bronze buttons, from the neck to the belt. */
const buttons = (on: Drape, u: number, heights: readonly number[]) =>
  heights
    .map((v) => on.spot(u, v))
    .map(
      ({ x, y }) =>
        dot(x + 0.4, y + 0.8, 2, 2, BRONZE.deep, 0.8) +
        dot(x, y, 1.9, 1.9, INK) +
        dot(x, y, 1.35, 1.35, GOLD),
    )
    .join("");
/** Dress and belt; `sewnOn` is what this side of it has of its own. */
const worn = (k: Kit, view: "front" | "side", sewnOn: string) => {
  const on = ROUND[view];
  return (
    k.form(
      CUT[view],
      clothFill(k, "dress", BRONZE, [70, 122, 130, 146]),
      folds(k) +
        sewnOn +
        castBand(on, 134.4, 5.4) +
        dotted(on, 151) +
        castBand(on, 159.4) +
        fading(k, "far", on.down(0.99, 116, 170), 12, BRONZE.deep, 0.55, true) +
        headShade(k, BRONZE, SHADE),
      { outline: CUT[view].replace(/Z$/, "") },
    ) + belt(k, on)
  );
};
const down = (k: Kit) => {
  const on = ROUND.front;
  return (
    worn(k, "front", seam(on.down(0, 112, BELT[0]), BRONZE, 1.2)) +
    buttons(on, 0, [126.6, 132]) +
    hanging(k, "end", [100, 150]) +
    clasp(k, 100, 149.6)
  );
};
/** Where the buttoned front shows in profile. */
const FRONT_SEAM = -0.72;
const left = (k: Kit) => {
  const on = ROUND.side;
  return (
    worn(
      k,
      "side",
      line(
        smooth(on.down(FRONT_SEAM, 112, BELT[0]), false),
        BRONZE.deep,
        1.3,
        0.8,
      ),
    ) +
    buttons(on, FRONT_SEAM, [126, 132]) +
    hanging(k, "end", [79.6, 145], { width: 9 }) +
    clasp(k, 79.4, 146.4)
  );
};
const up = (k: Kit) =>
  worn(k, "front", seam(ROUND.front.down(0, 112, BELT[0]), BRONZE, 1.2)) +
  hanging(k, "end", [100, 147], { width: 15 });
export const dress: Record<RedesignView, (k: Kit) => string> = {
  down,
  left,
  up,
};
