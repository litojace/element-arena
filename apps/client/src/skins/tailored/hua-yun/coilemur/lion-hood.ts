import {
  dot,
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit } from "../../types";
import { fleece } from "../fleece";
import { GILT, INK, JADE, RED, WOOL } from "./cloth";

/**
 * A lion's head worn as a cap between the ears: big round eyes under woolly
 * brows, a curled nose at the brow, a gilt horn, and a thick white mane round
 * the edge.
 */
const CROWN: Record<RedesignView, string> = {
  down: "M64 70Q60 48 76 40Q88 34.6 100 34.6Q112 34.6 124 40Q140 48 136 70Q100 54 64 70Z",
  left: "M64 67Q61 47 75 40Q88 34.6 102 36Q122 39.6 131.6 52Q139 64 138.6 82Q108 58 64 67Z",
  up: "M62 70Q59 49 74 41.6Q87 35.4 100 35.4Q113 35.4 126 41.6Q141 49 138 70Q100 84 62 70Z",
};
const MANE: Record<RedesignView, readonly Pt[]> = {
  down: [
    [61, 72],
    [78, 64],
    [100, 61.4],
    [122, 64],
    [139, 72],
  ],
  left: [
    [61, 68.4],
    [82, 63],
    [106, 65.4],
    [126, 73.6],
    [140, 85],
  ],
  up: [
    [59, 69],
    [78, 77.6],
    [100, 80.4],
    [122, 77.6],
    [141, 69],
  ],
};
/** One eye, on the viewer's right: it looks a little up, pleased. */
const eye = (k: Kit) =>
  k.form(
    "M-7.4 0A7.4 7.4 0 1 0 7.4 0A7.4 7.4 0 1 0 -7.4 0Z",
    "#ffffff",
    dot(-0.6, 0.4, 4.6, 4.8, JADE) +
      dot(-0.6, 0.4, 3, 3.2, "#1a1208") +
      dot(-2, -1.4, 1.3, 1.3, "#ffffff"),
  ) +
  // The brow: a curl of wool.
  line("M-8 -5.6Q-1 -12.4 8.4 -6.4", INK, 6.4) +
  line("M-8 -5.6Q-1 -12.4 8.4 -6.4", WOOL, 3.6);
const horn = (k: Kit) =>
  k.form(
    "M-6 3Q-5 -6 -1.4 -10.6Q0.6 -13.4 2.6 -12.6Q3 -4 6 3Q0 6 -6 3Z",
    clothFill(k, "horn", GILT, [-6, 0, 6, 0]),
    line("M-4.6 -2Q0 0.4 4 -2.4M-3 -6.4Q0 -4.6 3 -6.8", GILT.deep, 1.2, 0.8),
  );
const nose = (k: Kit) =>
  k.form(
    "M-8.6 0Q-9 -5.4 -3.6 -5Q0 -8 3.6 -5Q9 -5.4 8.6 0Q7 4.4 0 3.8Q-7 4.4 -8.6 0Z",
    clothFill(k, "nose", GILT, [-8, 0, 8, 0]),
    flat(
      "M-5.6 0.6a1.6 1.4 0 1 0 3.2 0a1.6 1.4 0 1 0 -3.2 0ZM2.4 0.6a1.6 1.4 0 1 0 3.2 0a1.6 1.4 0 1 0 -3.2 0Z",
      GILT.deep,
    ),
  );
const face = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return group(horn(k), "translate(100 41)");
  if (dir === "left")
    return (
      group(horn(k), "translate(82 41) rotate(-6)") +
      group(eye(k), "translate(96 52) rotate(6)") +
      group(eye(k), "translate(71 53) scale(.6 .94)") +
      group(nose(k), "translate(80 62) scale(.8 .9)")
    );
  const right = group(eye(k), "translate(117 51.4) rotate(6)");
  return (
    group(horn(k), "translate(100 41)") +
    right +
    mirrored(right) +
    group(nose(k), "translate(100 58.6)")
  );
};
export const lionHood = (dir: RedesignView) => (k: Kit) =>
  k.form(
    CROWN[dir],
    clothFill(k, "crown", RED, [64, 44, 136, 66]),
    line(
      "M100 35Q96 50 98 82M78 38Q70 54 72 80M122 38Q130 54 128 80",
      GILT.base,
      1.8,
      0.8,
    ) +
      fading(
        k,
        "crownfar",
        [
          [128, 40],
          [138, 58],
          [138, 80],
        ],
        13,
        RED.deep,
        0.55,
        true,
      ),
  ) +
  face(k, dir) +
  fleece(MANE[dir], { r: 5.2, count: 15, ink: INK });
