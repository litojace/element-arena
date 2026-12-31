import { dot, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { FURS } from "../props/furs";
import { BRASS, CORAL } from "./cloth";

const INK = FURS.tidefin.ink;
/** Upright on its foot at (0, 0), `long` to the tip of the middle prong. */
export const trident = (k: Kit, long: number) => {
  const root = -long + 27,
    shaft = `M0 0V${root}`;
  const metal = k.linear(
    "metal",
    [-13, root - 20, 13, root],
    [
      [0, BRASS.light],
      [0.45, BRASS.base],
      [1, BRASS.deep],
    ],
  );
  const p = (x: number, y: number) => `${x} ${root + y}`;
  /** Two outer prongs in one curve, and the barbed middle one. */
  const head = `M${p(-3, 2)}Q${p(-13.6, -1)} ${p(-12.4, -14)}L${p(-15.6, -13)}L${p(-10.4, -24)}L${p(-6.4, -13)}L${p(-8.8, -13.6)}Q${p(-9, -6)} ${p(-2, -4.6)}V${root - 17}L${p(-4.6, -16)}L${p(0, -27)}L${p(4.6, -16)}L${p(2, -17)}V${root - 4.6}Q${p(9, -6)} ${p(8.8, -13.6)}L${p(6.4, -13)}L${p(10.4, -24)}L${p(15.6, -13)}L${p(12.4, -14)}Q${p(13.6, -1)} ${p(3, 2)}Z`;
  return (
    line(shaft, INK, 6.6) +
    line(shaft, BRASS.deep, 4.2) +
    line(`M-0.8 -1V${root}`, BRASS.base, 2.4) +
    line(`M0 ${root + 8}V${root + 3}`, INK, 10.4) +
    line(`M0 ${root + 8}V${root + 3}`, CORAL.base, 7) +
    dot(0, 0, 3.8, 3.8, INK) +
    dot(0, 0, 2.4, 2.4, BRASS.base) +
    softGlow(
      k,
      { at: [0, root - 6], r: 17, color: "#d8fff6" },
      k.form(head, metal, "") +
        dot(0, root - 5, 6, 6, INK) +
        dot(
          0,
          root - 5,
          4.7,
          4.7,
          k.radial(
            "pearl",
            [-1.4, root - 6.6, 6.4],
            [
              [0, "#ffffff"],
              [0.6, "#e6fff8"],
              [1, "#9fd8e6"],
            ],
          ),
        ) +
        dot(-1.6, root - 6.6, 1.2, 1.2, "#ffffff"),
    )
  );
};
