import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import { yuzu } from "../../props/yuzu";
import type { Kit } from "../../types";
import { BLUE, INK, TOWEL } from "./cloth";

/**
 * A bather's small towel, folded in four and laid on the head, where it stays
 * dry; a yuzu out of the bath sits on it. Drawn round the middle of its foot,
 * which bends over the crown.
 */
const LAYERS = {
  under:
    "M-27 -5Q0 -12.6 27 -5Q30.4 -1 28.4 3.4Q0 -5.4 -28.4 3.4Q-30.4 -1 -27 -5Z",
  over: "M-26 -12.4Q0 -20 26 -12.4Q29.4 -8.4 27.4 -4Q0 -12.4 -27.4 -4Q-29.4 -8.4 -26 -12.4Z",
};
const folded = (k: Kit) =>
  (["under", "over"] as const)
    .map((layer, i) =>
      k.form(
        LAYERS[layer],
        clothFill(k, `towel${layer}`, TOWEL, [-26, -14, 26, 0]),
        line(
          i
            ? "M-19.4 -14.6L-20.6 -6.4M-16.2 -15.4L-17.2 -7.4"
            : "M-19.8 -7.4L-21 1M-16.6 -8.2L-17.6 0",
          BLUE,
          1.7,
        ) +
          fading(
            k,
            `towelside${i}`,
            [
              [28, -16],
              [28, -4],
              [28, 6],
            ],
            12,
            TOWEL.deep,
            0.6,
            true,
          ),
      ),
    )
    .join("") + line("M-25 -9.4Q0 -17 25.6 -9", TOWEL.deep, 1, 0.5);
const AT: Record<RedesignView, readonly [at: Pt, turn: number, wide: number]> =
  {
    down: [[100, 56], 0, 1],
    left: [[96, 56], -1, 0.76],
    up: [[100, 57], 0, 1],
  };
export const towel = (dir: RedesignView) => (k: Kit) => {
  const [[x, y], turn, wide] = AT[dir];
  return group(
    path(
      `M${-24 * wide} 4Q0 -5 ${24 * wide} 4Q0 0 ${-24 * wide} 4Z`,
      INK,
      ' stroke="none" opacity=".25"',
    ) +
      group(folded(k), `scale(${wide} 1)`) +
      yuzu(k, "yuzutop", {
        at: [0, -25],
        size: 1.12,
        ink: INK,
        leaf: dir === "up" ? -1 : 1,
      }),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
