import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { BINDING, FELT } from "./cloth";

/**
 * A small plain tricorn between the fins of its head: a low crown, the brim
 * turned up on three sides, a narrow binding.
 */
const Y = 63;
const n = (v: number) => +v.toFixed(1);
export const tricorn = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("tidefin", dir, Y),
    m = (a + b) / 2,
    half = (b - a) / 2;
  const x = (share: number) => n(m + half * share),
    y = (by: number) => n(Y + by);
  const crown = `M${x(-0.82)} ${y(2)}C${x(-0.86)} ${y(-18)} ${x(-0.5)} ${y(-25)} ${m} ${y(-25)}C${x(0.5)} ${y(-25)} ${x(0.86)} ${y(-18)} ${x(0.82)} ${y(2)}Z`;
  // Its three points: over the brow, and one behind each ear.
  const { flap, bound } = {
    down: {
      flap: `M${x(-1.1)} ${y(-13)}Q${x(-0.6)} ${y(-15)} ${m} ${y(-3)}Q${x(0.6)} ${y(-15)} ${x(1.1)} ${y(-13)}Q${x(1.04)} ${y(1)} ${x(0.6)} ${y(3.6)}Q${x(0.24)} ${y(5)} ${m} ${y(10)}Q${x(-0.24)} ${y(5)} ${x(-0.6)} ${y(3.6)}Q${x(-1.04)} ${y(1)} ${x(-1.1)} ${y(-13)}Z`,
      bound: `M${x(-1.1)} ${y(-13)}Q${x(-0.6)} ${y(-15)} ${m} ${y(-3)}Q${x(0.6)} ${y(-15)} ${x(1.1)} ${y(-13)}`,
    },
    left: {
      flap: `M${x(-1.16)} ${y(3)}Q${x(-0.86)} ${y(-2)} ${x(-0.5)} ${y(-10)}Q${x(0.1)} ${y(-18)} ${x(0.66)} ${y(-13)}Q${x(0.92)} ${y(-11)} ${x(1.12)} ${y(-14)}Q${x(1.12)} ${y(2)} ${x(0.7)} ${y(5)}Q${x(0)} ${y(9)} ${x(-0.7)} ${y(6)}Q${x(-1.02)} ${y(7)} ${x(-1.16)} ${y(3)}Z`,
      bound: `M${x(-1.16)} ${y(3)}Q${x(-0.86)} ${y(-2)} ${x(-0.5)} ${y(-10)}Q${x(0.1)} ${y(-18)} ${x(0.66)} ${y(-13)}Q${x(0.92)} ${y(-11)} ${x(1.12)} ${y(-14)}`,
    },
    up: {
      flap: `M${x(-1.1)} ${y(-13)}Q${m} ${y(-17)} ${x(1.1)} ${y(-13)}Q${x(1.04)} ${y(3)} ${x(0.6)} ${y(7)}Q${m} ${y(12)} ${x(-0.6)} ${y(7)}Q${x(-1.04)} ${y(3)} ${x(-1.1)} ${y(-13)}Z`,
      bound: `M${x(-1.1)} ${y(-13)}Q${m} ${y(-17)} ${x(1.1)} ${y(-13)}`,
    },
  }[dir];
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", FELT, [x(-0.8), y(-24), x(0.8), Y]),
      flat(
        `M${x(-1.2)} ${y(-14)}H${x(1.2)}V${y(6)}H${x(-1.2)}Z`,
        FELT.deep,
        0.5,
      ) +
        line(
          `M${x(-0.56)} ${y(-19)}Q${x(-0.3)} ${y(-22.4)} ${x(0.06)} ${y(-22.6)}`,
          FELT.light,
          2,
          0.7,
        ),
    ) +
    k.form(
      flap,
      clothFill(k, "flap", FELT, [x(-1.1), y(-12), x(1.1), y(6)]),
      group(line(bound, FELT.deep, 7, 0.6), "translate(0 4)") +
        line(bound, "#8a5a1c", 5.4) +
        line(bound, BINDING, 3.4),
    )
  }</g>`;
};
