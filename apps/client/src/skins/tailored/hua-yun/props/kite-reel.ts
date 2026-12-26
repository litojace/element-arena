import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A kite flyer's reel: line wound on a wooden spool that turns on a handle. */
const WOOD = { lit: "#ecb878", base: "#a9683a", deep: "#5f3216" };
export const kiteReel = (
  k: Kit,
  { foot: [x, y], lean, ink }: { foot: Pt; lean: number; ink: string },
) => {
  const wood = (name: string) =>
    k.linear(
      name,
      [-12, 0, 12, 0],
      [
        [0, WOOD.lit],
        [0.5, WOOD.base],
        [1, WOOD.deep],
      ],
    );
  return group(
    line("M0 0V-22", ink, 6.6) +
      line("M0 0V-22", WOOD.base, 4) +
      line("M-1 -1V-21", WOOD.lit, 1.1) +
      k.form(
        "M-9 -38H9V-24H-9Z",
        "#fff4dc",
        line("M-9 -35.4L9 -33.4M-9 -32L9 -30M-9 -28.6L9 -26.6", "#d2453a", 1.5),
      ) +
      k.form(
        "M-12.6 -26Q0 -23.6 12.6 -26V-21.6Q0 -19 -12.6 -21.6Z",
        wood("reela"),
        "",
      ) +
      k.form(
        "M-12.6 -41Q0 -43.6 12.6 -41V-36.6Q0 -34 -12.6 -36.6Z",
        wood("reelb"),
        "",
      ),
    `translate(${x} ${y}) rotate(${lean})`,
  );
};
