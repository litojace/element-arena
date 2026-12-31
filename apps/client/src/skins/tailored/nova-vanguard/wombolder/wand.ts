import { airLight, line, path } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { BEAM, INK, SLATE, STEEL } from "./cloth";

/** A marshal's wand: a rubber grip, and a cone of light you can see from far off. */
export const wand = (k: Kit, long: number) => {
  const from = -long * 0.36,
    cone = `M-4.6 ${from}L-6 ${-long + 6}Q-5.6 ${-long} 0 ${-long}Q5.6 ${-long} 6 ${-long + 6}L4.6 ${from}Z`;
  return (
    airLight(
      0,
      -long * 0.68,
      26,
      k.radial(
        "air",
        [0, -long * 0.68, 26],
        [
          [0.2, BEAM, 0.6],
          [1, BEAM, 0],
        ],
      ),
    ) +
    lit(
      k.form(
        cone,
        k.linear(
          "cone",
          [0, from, 0, -long],
          [
            [0, "#ff7a2e"],
            [0.55, "#ffb04a"],
            [1, "#fff0b8"],
          ],
        ),
        line(`M-2.6 ${from - 3}L-3.2 ${-long + 7}`, "#ffffff", 2, 0.85),
      ),
      BEAM,
    ) +
    line(`M0 0V${from}`, INK, 9.4) +
    line(`M0 0V${from}`, SLATE.base, 6.6) +
    line(`M-1.6 -1V${from + 2}`, SLATE.light, 1.2, 0.9) +
    path(
      `M-7 ${from - 2.6}Q0 ${from - 0.6} 7 ${from - 2.6}V${from + 2.4}Q0 ${from + 4.4} -7 ${from + 2.4}Z`,
      STEEL.mid,
      ' stroke-width="1.8"',
    )
  );
};
