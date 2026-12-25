import { line } from "../../../../champion-redesign/kit";
import { stitches } from "../../folds";
import { type Kit } from "../../types";

/** The fan he cools the lion with: a dried areca sheath, laced round its rim. */
const palmFan = (k: Kit) => {
  const leaf =
    "M0 6Q-19 2 -20.6 -15Q-20 -31 -5 -35Q12 -37 19 -24Q24 -8 12 1Q6 5 0 6Z";
  return (
    line("M0 0L1 14", "#5f3a17", 7) +
    line("M0 0L1 14", "#c98f45", 4) +
    k.form(
      leaf,
      k.linear(
        "fan",
        [-16, -32, 16, 4],
        [
          [0, "#f7dfa6"],
          [0.45, "#e2b566"],
          [1, "#a56c2c"],
        ],
      ),
      line(
        "M0 4Q-12 -10 -14 -26M0 4Q-5 -14 -4 -34M0 4Q4 -14 8 -33M0 4Q10 -8 18 -22",
        "#a56c2c",
        1.2,
        0.6,
      ) +
        line(leaf, "#c23a2a", 5.4) +
        stitches(leaf, "#ffe3a4", 1.5, 2.6),
    )
  );
};
export const fanAt = (x: number, y: number, turn: number) => (k: Kit) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${palmFan(k)}</g>`;
