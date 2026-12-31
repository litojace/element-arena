import { line, oval, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD, LAPIS } from "../metal";

/** A herald's long straight trumpet of beaten brass, its bell up. */
export const trumpet = (
  k: Kit,
  {
    foot: [x, y],
    tall,
    lean,
    ink,
  }: { foot: Pt; tall: number; lean: number; ink: string },
) => {
  const neck = -tall + 17;
  return `<g transform="translate(${x} ${y}) rotate(${lean})">${
    line(`M0 0V${neck}`, ink, 6.6) +
    line(`M0 0V${neck}`, GOLD.base, 4.2) +
    line(`M-0.9 0V${neck}`, GOLD.lit, 1.2) +
    line("M-2.8 0H2.8", ink, 5) +
    line("M-2.8 0H2.8", GOLD.lit, 2.6) +
    [-tall * 0.42, -tall * 0.56]
      .map((v) => line(`M-2 ${v}H2`, LAPIS, 3))
      .join("") +
    k.form(
      `M-2.4 ${neck + 2}Q-3 ${neck - 8} -10.4 ${-tall}Q0 ${-tall + 5} 10.4 ${-tall}Q3 ${neck - 8} 2.4 ${neck + 2}Z`,
      k.linear(
        "bell",
        [-9, -tall, 9, -tall + 8],
        [
          [0, GOLD.lit],
          [0.4, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      line(`M-1.6 ${neck}Q-2.4 ${neck - 7} -6.4 ${-tall + 3}`, "#fff8dc", 1.2),
    ) +
    oval(0, -tall, 10.4, 3.6, "#8a4d10") +
    oval(0, -tall + 0.7, 6.6, 1.7, "#4a2408", ' stroke="none"')
  }</g>`;
};
