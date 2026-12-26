import { group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { INK, STEEL } from "./cloth";

/** Open at the top, ringed at the foot, upright from (0, 0). */
export const spanner = (k: Kit, long: number) => {
  const steel = (name: string) =>
    k.linear(
      name,
      [-12, 0, 12, 0],
      [
        [0, STEEL.base],
        [0.35, STEEL.light],
        [0.6, STEEL.base],
        [1, STEEL.deep],
      ],
    );
  const shaft = `M0 -2V${-long + 10}`;
  return (
    line(shaft, INK, 9.4) +
    line(shaft, STEEL.base, 6.2) +
    line(`M-1.4 -4V${-long + 12}`, "#ffffff", 1.5, 0.85) +
    line(`M2.2 -4V${-long + 12}`, STEEL.deep, 1.2, 0.7) +
    group(
      k.form(
        "M-4.4 12L-11.4 5.4Q-15 -1 -12.4 -9L-7 -13.4L-5 -3.6Q0 0.6 5 -3.6L7 -13.4L12.4 -9Q15 -1 11.4 5.4L4.4 12Z",
        steel("jaw"),
        line("M-10.6 -7.6Q-12 -1 -8.6 3.6", "#ffffff", 1.6, 0.9),
      ),
      `translate(0 ${-long + 2})`,
    )
  );
};
