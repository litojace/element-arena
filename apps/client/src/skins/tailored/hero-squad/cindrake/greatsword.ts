import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { edgeGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { FURS } from "../props/furs";

const INK = FURS.cindrake.ink,
  LAVA = "#ff8a1f";
/** Where the guard is, above the pommel. */
const GUARD = 27;
/** Upright on its pommel at (0, 0), `long` to its tip. */
export const greatsword = (k: Kit, long: number) => {
  const tip = -long,
    root = -GUARD - 3;
  const blade = `M-7 ${root}L-8.6 ${tip + 17}L0 ${tip}L8.6 ${tip + 17}L7 ${root}Z`,
    seam = `M0 ${root - 3}L-1.6 ${root - 14}L1.8 ${root - 25}L-1.4 ${root - 36}L0 ${tip + 14}`;
  return (
    k.form(
      blade,
      k.linear(
        "blade",
        [-8, 0, 8, 0],
        [
          [0, "#a9a5b8"],
          [0.3, "#6d6678"],
          [0.55, "#4a4452"],
          [1, "#2c2632"],
        ],
      ),
      line(
        `M-5.8 ${root}L-7 ${tip + 17.6}L-0.4 ${tip + 3}`,
        "#f0eef8",
        1.3,
        0.9,
      ),
    ) +
    edgeGlow(seam, LAVA) +
    line(seam, "#c23a10", 5) +
    line(seam, LAVA, 3.6) +
    line(seam, "#fff0a0", 1.4) +
    // The grip, bound in leather.
    path("M-2.8 -1H2.8V-26H-2.8Z", "#7a4630", ' stroke-width="1.8"') +
    line(
      "M-2.6 -5L2.6 -7.4M-2.6 -10L2.6 -12.4M-2.6 -15L2.6 -17.4M-2.6 -20L2.6 -22.4",
      "#3f2018",
      1.2,
    ) +
    k.form(
      `M-13 ${-GUARD - 4}Q0 ${-GUARD - 1} 13 ${-GUARD - 4}L12 ${-GUARD + 2}Q0 ${-GUARD + 4} -12 ${-GUARD + 2}Z`,
      k.linear(
        "guard",
        [0, -GUARD - 4, 0, -GUARD + 3],
        [
          [0, "#ffe3a0"],
          [0.5, "#e09a34"],
          [1, "#8a4c14"],
        ],
      ),
      "",
    ) +
    dot(0, 0, 4.8, 4.8, INK) +
    dot(0, 0, 3.4, 3.4, "#e09a34") +
    flat("M-2 -1.4Q0 -3 1.4 -2Q0 -1.4 -1.2 0Z", "#fff0c0")
  );
};
