import { line, path, smooth } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { ringEdges } from "../props/tilted-ring";
import { sewn } from "../drape";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#4a0a0c",
  STALK_INK = "#173d1c";
const POD = fabric("silk", "#b8131f", { light: "#ff8a6a", deep: "#5c0714" }),
  CALYX = fabric("cotton", "#3f9a3f", { light: "#a9dc6a", deep: "#1c5a2c" });
const VEST = cutTo({ hem: 151, wide: [33, 32] });

/** A pepper's pod: glossy, with long hollows from the calyx to the hem. */
const vest = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: VEST,
    cloth: POD,
    ink: INK,
    folds: [
      [-0.66, 120, 8],
      [-0.24, 122, 7],
      [0.24, 122, 7],
      [0.66, 120, 8],
    ],
    sewnOn: (_, on) => line(on.level(150), POD.deep, 3, 0.7),
  }) +
  petalRing(k, VEST.on[sideOf(dir)], {
    name: "calyx",
    cut: "pointed",
    cloth: CALYX,
    ink: STALK_INK,
    at: 113,
    count: 7,
    long: 17,
    wide: 7.6,
  });

/** The pepper's own cap: its calyx on the brow, the curled stalk before the flame. */
const LEAF = "M-7 -5Q-7.6 5 0 12Q7.6 5 7 -5Z";
const cap = (dir: RedesignView) => {
  const run = ringEdges(
    { head: "cindrake", brow: 63, nape: 65, tall: 0, thick: 1.4 },
    dir,
  )(1);
  const [x, y] = [run[4][0], run[4][1] - 8];
  const leaves = [1, 7, 2, 6, 3, 5, 4]
    .map((i) =>
      sewn(
        path(
          LEAF,
          i % 2 ? CALYX.base : "#4faa48",
          ` stroke="${STALK_INK}" stroke-width="1.8"`,
        ) + line("M0 -4V7", CALYX.light, 1.2, 0.8),
        {
          x: run[i][0],
          y: run[i][1] - 3,
          narrow: 1 - Math.abs(i - 4) * 0.1,
          slope: (i - 4) * -0.09,
        },
      ),
    )
    .join("");
  // Rounded over the crown, down to where the leaves begin.
  const [left, right] = [run[0], run[8]],
    top = smooth(
      [
        [left[0] + 5, left[1] - 5],
        [left[0] + 16, y - 7],
        [x, y - 11],
        [right[0] - 16, y - 7],
        [right[0] - 5, right[1] - 5],
        [run[6][0], run[6][1] - 3],
        [x, y + 6],
        [run[2][0], run[2][1] - 3],
      ],
      true,
    );
  const way = dir === "up" ? -1 : 1,
    stalk = `M${x} ${y - 8}Q${x - way} ${y - 17} ${x + way * 8} ${y - 20}`;
  return (
    leaves +
    path(top, CALYX.base, ` stroke="${STALK_INK}" stroke-width="1.8"`) +
    line(
      `M${left[0] + 14} ${y - 2}Q${x - 12} ${y - 8} ${x - 5} ${y - 7.6}`,
      CALYX.light,
      2,
      0.7,
    ) +
    line(stalk, STALK_INK, 8.4) +
    line(stalk, CALYX.base, 5.2) +
    line(stalk, CALYX.light, 1.5, 0.85)
  );
};

/**
 * Cindrake "Chili Pepper": a pod vest of red satin, hollowed as a pepper is,
 * under the green calyx it hung from; the stalk still on its head.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [151.4, 156], longer: 6 },
  bareWrists: true,
  ownCrest: true,
  dress: ({ dir }) => ({
    body: { over: (k) => vest(k, dir) },
    // Before its flame: on the hat's layer in front, on the head's otherwise.
    [dir === "down" ? "hat" : "head"]: { over: () => cap(dir) },
  }),
};
