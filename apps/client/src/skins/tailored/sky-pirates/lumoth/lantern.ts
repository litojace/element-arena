import {
  airLight,
  dot,
  flat,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";

/** What burns in it: the light it throws, its glass from the middle, its flame. */
export interface LampLight {
  glow: string;
  glass: readonly [core: string, mid: string, rim: string];
  flame: string;
}
/** A ship's lantern, hung from (0, 0) by its bail: brass round lit glass. */
export const lantern = (
  k: Kit,
  ink: string,
  { glow, glass, flame }: LampLight,
) => {
  const brass = k.linear(
    "brass",
    [-9, 0, 9, 0],
    [
      [0, GOLD.lit],
      [0.45, GOLD.mid],
      [1, GOLD.deep],
    ],
  );
  const bail = "M-8.6 11.6Q-10 0 0 0Q10 0 8.6 11.6";
  return (
    airLight(
      0,
      21,
      24,
      k.radial(
        "air",
        [0, 21, 24],
        [
          [0.3, glow, 0.55],
          [1, glow, 0],
        ],
      ),
    ) +
    line(bail, ink, 5) +
    line(bail, GOLD.mid, 2.4) +
    lit(
      path(
        "M-7 14Q-11 21 -7 29H7Q11 21 7 14Z",
        k.radial(
          "glass",
          [0, 23, 11],
          [
            [0, glass[0]],
            [0.5, glass[1]],
            [1, glass[2]],
          ],
        ),
        "",
      ) +
        flat(
          "M0 16.6Q4.4 22 2.6 25.6Q0 28.4 -2.6 25.6Q-4.4 22 0 16.6Z",
          flame,
        ) +
        flat(
          "M0 20.4Q2.2 23.4 1.2 25.4Q0 26.6 -1.2 25.4Q-2.2 23.4 0 20.4Z",
          glass[0],
        ),
      glow,
    ) +
    line("M-4.4 14.6Q-7 21 -4.4 28.4M4.4 14.6Q7 21 4.4 28.4", GOLD.deep, 1.7) +
    line("M-7 18Q-7.8 21 -7 24", "#ffffff", 1.7, 0.9) +
    k.form(
      "M-9.6 14.4Q-7 9 -3.4 7.4H3.4Q7 9 9.6 14.4Q0 17 -9.6 14.4Z",
      brass,
      line("M-6 12.4Q0 14.2 6 12.4", GOLD.lit, 1.2),
    ) +
    dot(0, 6.6, 3, 2, ink) +
    dot(0, 6.4, 1.8, 1, GOLD.lit) +
    k.form(
      "M-8.6 28Q0 30.4 8.6 28L9.8 33Q0 36 -9.8 33Z",
      brass,
      line("M-7.4 30.4Q0 32.6 7.4 30.4", GOLD.lit, 1.2),
    )
  );
};
