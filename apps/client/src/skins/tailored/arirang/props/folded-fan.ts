import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A folding fan (hapjukseon), shut: lacquered outer ribs, the paper's folds between. */
const LACQUER = { lit: "#e0905a", base: "#9c3f22", deep: "#4f1a12" },
  PAPER = { lit: "#fffdf0", base: "#f0e2bd", deep: "#b7955c" };
export function foldedFan(
  k: Kit,
  { foot, lean, size }: { foot: Pt; lean: number; size: number },
) {
  return group(
    path(
      "M-2.6 1Q-5 -16 -5.6 -32Q0 -34.6 5.6 -32Q5 -16 2.6 1Q0 3 -2.6 1Z",
      k.linear(
        "fan",
        [-5, 0, 5, 0],
        [
          [0, LACQUER.lit],
          [0.3, LACQUER.base],
          [1, LACQUER.deep],
        ],
      ),
      ' stroke-width="1.6"',
    ) +
      path(
        "M-2.8 -14Q-3.2 -24 -3.4 -32.6Q0 -34 3.4 -32.6Q3.2 -24 2.8 -14Q0 -12.6 -2.8 -14Z",
        PAPER.base,
        ' stroke="none"',
      ) +
      line("M-1.6 -14V-32M0 -13.6V-32.6M1.6 -14V-32", PAPER.deep, 0.8, 0.9) +
      line("M-2.6 -15V-31.6", PAPER.lit, 0.8) +
      path(
        "M-1.5 0A1.5 1.5 0 1 0 1.5 0A1.5 1.5 0 1 0 -1.5 0Z",
        "#f3cf6a",
        ' stroke-width=".9"',
      ),
    `translate(${foot.join(" ")}) rotate(${lean}) scale(${size})`,
  );
}
