import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A mason's mallet turned from one piece of wood: a bell-shaped head on a haft. */
export const mallet = (
  k: Kit,
  {
    top: [x, y],
    foot,
    ink,
    wood,
  }: {
    /** Where the haft runs into the head. */
    top: Pt;
    foot: Pt;
    ink: string;
    wood: { lit: string; base: string; deep: string };
  },
) => {
  const lean = (Math.atan2(x - foot[0], foot[1] - y) * 180) / Math.PI,
    haft = `M${foot.join(" ")}L${x} ${y}`;
  return (
    line(haft, ink, 7.2) +
    line(haft, wood.base, 4.6) +
    `<g transform="translate(-.9 -.3)">${line(haft, wood.lit, 1.4, 0.9)}</g>` +
    `<g transform="translate(${x} ${y}) rotate(${lean.toFixed(1)})">${k.form(
      "M-3.4 4Q-4 -1 -9.4 -5Q-12 -12 -10.4 -21Q-9 -26.4 0 -26.8Q9 -26.4 10.4 -21Q12 -12 9.4 -5Q4 -1 3.4 4Z",
      k.linear(
        "mallet",
        [-11, -16, 11, -8],
        [
          [0, wood.lit],
          [0.4, wood.base],
          [1, wood.deep],
        ],
      ),
      // The grain, and the dents of long work round its middle.
      line(
        "M-6 -23Q-7.4 -12 -5.4 -5M0.6 -24.6Q0 -12 0.8 -1M6.4 -23Q7.6 -13 5.4 -5",
        wood.deep,
        1.1,
        0.55,
      ) +
        flat(
          "M-9.6 -15.6Q0 -12.6 10 -15.6L9.6 -9.6Q0 -6.8 -9 -9.6Z",
          wood.deep,
          0.3,
        ) +
        line("M-7.6 -20.6Q-8.6 -14 -7.4 -8", "#ffffff", 1.3, 0.6),
    )}</g>`
  );
};
