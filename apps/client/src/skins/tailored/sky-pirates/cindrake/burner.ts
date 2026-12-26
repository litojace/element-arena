import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { FIRE, HIDE, INK } from "./cloth";

/**
 * A balloon's hand burner, standing up from (0, 0): a leather grip, a brass
 * tank with its valve, a coil, and the flame that keeps the ship in the air.
 */
export const burner = (k: Kit, long: number) => {
  const tank = -long * 0.42,
    mouth = -long + 10;
  const brass = k.linear(
    "brass",
    [-8, 0, 8, 0],
    [
      [0, GOLD.lit],
      [0.45, GOLD.mid],
      [1, GOLD.deep],
    ],
  );
  return (
    airLight(
      0,
      mouth - 12,
      24,
      k.radial(
        "air",
        [0, mouth - 12, 24],
        [
          [0.25, FIRE.mid, 0.6],
          [1, FIRE.mid, 0],
        ],
      ),
    ) +
    line(`M0 0V${tank}`, INK, 9) +
    line(`M0 0V${tank}`, HIDE.base, 6) +
    line(`M-2 -1.6L2.4 -4M-2 -6L2.4 -8.4`, HIDE.light, 1.4) +
    dot(0, 1, 5.4, 4, INK) +
    dot(0, 0.8, 3.8, 2.6, GOLD.mid) +
    lit(
      path(
        `M-6 ${mouth + 1}Q-11.4 ${mouth - 8} -6.6 ${mouth - 14}Q-5.6 ${mouth - 11} -4 ${mouth - 11}Q-4 ${mouth - 20} 2.4 ${mouth - 26}Q2 ${mouth - 19} 6 ${mouth - 15.6}Q12 ${mouth - 9} 6 ${mouth + 1}Z`,
        k.linear(
          "flame",
          [0, mouth - 24, 0, mouth],
          [
            [0, FIRE.deep],
            [0.5, FIRE.mid],
            [1, FIRE.lit],
          ],
        ),
        ' stroke-width="1.9"',
      ) +
        flat(
          `M-3 ${mouth}Q-5 ${mouth - 6} -.4 ${mouth - 12}Q4.8 ${mouth - 6} 3 ${mouth}Z`,
          "#fffdf0",
        ),
      FIRE.mid,
    ) +
    k.form(
      `M-7.4 ${tank - 1}V${mouth + 10}Q-7.4 ${mouth + 6} 0 ${mouth + 5.4}Q7.4 ${mouth + 6} 7.4 ${mouth + 10}V${tank - 1}Q0 ${tank + 3} -7.4 ${tank - 1}Z`,
      brass,
      line(`M-8 ${tank - 5}Q0 ${tank - 1.6} 8 ${tank - 5}`, GOLD.deep, 1.6) +
        line(`M-4 ${tank - 3}V${mouth + 9}`, "#ffffff", 1.8, 0.75),
    ) +
    path(
      `M-9 ${mouth}Q0 ${mouth + 4} 9 ${mouth}L6.6 ${mouth + 7}Q0 ${mouth + 9.6} -6.6 ${mouth + 7}Z`,
      brass,
      ' stroke-width="1.9"',
    ) +
    line(
      `M-6.4 ${mouth + 3}Q0 ${mouth + 5.6} 6.4 ${mouth + 3}`,
      GOLD.lit,
      1.2,
    ) +
    // The valve's wheel, on its short stem.
    group(
      line("M0 0H4", INK, 4.6) +
        line("M0 0H4", GOLD.mid, 2.2) +
        `<ellipse cx="6" cy="0" rx="2.4" ry="5" fill="#d8452c" stroke-width="1.8"/>`,
      `translate(7 ${(tank + mouth + 10) / 2})`,
    )
  );
};
