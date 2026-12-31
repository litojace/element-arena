import {
  flat,
  group,
  line,
  oval,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * The lamp behind a shadow play's screen: a brass bowl of oil on three
 * chains, a wick alight at its spout.
 */
const BRASS = { lit: "#ffeaa8", base: "#d9a33a", deep: "#7e4f12" };
export const oilLamp = (k: Kit, [x, y]: Pt, ink: string) => {
  const chains = "M0 0L-9 17M0 0V17M0 0L9 17",
    flame =
      "M0 17.6Q-5.6 13 -2.6 7.4Q-0.6 4.6 -0.8 0.6Q5.4 5.4 4.8 11.4Q4.4 16 0 17.6Z";
  return group(
    oval(
      0,
      12,
      19,
      19,
      k.radial(
        "lampglow",
        [0, 12, 19],
        [
          [0, "#ffd56a", 0.6],
          [1, "#ffb43c", 0],
        ],
      ),
      ' stroke="none"',
    ) +
      line(chains, ink, 2.8) +
      line(chains, BRASS.base, 1.3) +
      lit(
        path(flame, "#ff9a2e", ` stroke="${ink}" stroke-width="1.4"`) +
          flat("M0.4 16.6Q-2.8 13.4 -0.8 9.4Q3.4 11.4 0.4 16.6Z", "#fff3a8"),
        "#ffc24a",
        "pulse",
      ) +
      k.form(
        "M-12.6 17Q0 20.6 12.6 17Q12.4 26.6 5 28.6L6.4 32H-6.4L-5 28.6Q-12.4 26.6 -12.6 17Z",
        k.linear(
          "brass",
          [-12, 16, 12, 30],
          [
            [0, BRASS.lit],
            [0.45, BRASS.base],
            [1, BRASS.deep],
          ],
        ),
        line("M-10.6 21Q0 24.4 10.6 21M-5 28.8H5", BRASS.deep, 1.2, 0.8),
      ),
    `translate(${x} ${y})`,
  );
};
