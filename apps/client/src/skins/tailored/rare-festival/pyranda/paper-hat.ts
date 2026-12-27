import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { PAPER, STRIPE } from "./cloth";

/**
 * A hat folded from one sheet of paper: a peaked crown, the brim folded up
 * round its foot, a crease wherever the sheet turns.
 */
const Y = 63,
  BRIM = 11,
  TALL = 36;
const n = (v: number) => +v.toFixed(1);
export const paperHat = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("pyranda", dir, Y),
    m = (a + b) / 2,
    half = (b - a) / 2 + 1.4,
    side = dir === "left",
    // From the side the peak is a ridge: the fold runs front to back.
    ridge = side ? 0.34 : 0;
  const x = (share: number) => n(m + half * share),
    top = Y - TALL;
  const crown = `M${x(-0.92)} ${Y - 6}L${x(-ridge)} ${top + (side ? 3 : 0)}L${x(ridge)} ${top}L${x(0.92)} ${Y - 6}Q${m} ${Y + 1} ${x(-0.92)} ${Y - 6}Z`,
    brim = `M${x(-1.08)} ${Y - BRIM}Q${m} ${Y - BRIM + 7} ${x(1.08)} ${Y - BRIM}L${x(1)} ${Y + 1}Q${m} ${Y + 8} ${x(-1)} ${Y + 1}Z`;
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", PAPER, [x(-0.7), top + 10, x(0.8), Y - 8]),
      flat(
        `M${x(ridge)} ${top}L${x(0.92)} ${Y - 4}H${x(0.3)}Z`,
        PAPER.deep,
        0.45,
      ) +
        line(
          `M${x(-ridge)} ${top}L${x(side ? -0.4 : 0)} ${Y}M${x(ridge)} ${top}L${x(side ? 0.36 : 0.3)} ${Y}`,
          PAPER.deep,
          1.2,
          0.8,
        ) +
        flat(`M${x(-1)} ${Y - 15}H${x(1)}V${Y}H${x(-1)}Z`, PAPER.deep, 0.35),
    ) +
    k.form(
      brim,
      clothFill(k, "brim", PAPER, [x(-0.9), Y - 8, x(0.9), Y + 2]),
      line(
        `M${x(-1.02)} ${Y - 3.6}Q${m} ${Y + 3.4} ${x(1.02)} ${Y - 3.6}`,
        STRIPE.base,
        3,
      ) +
        line(
          `M${x(-0.62)} ${Y - BRIM + 1}L${x(-0.5)} ${Y + 7}M${x(0.62)} ${Y - BRIM + 1}L${x(0.5)} ${Y + 7}`,
          PAPER.deep,
          1.1,
          0.8,
        ),
    )
  }</g>`;
};
