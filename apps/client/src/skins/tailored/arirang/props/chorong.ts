import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A cheongsa chorong: a lantern of silk in two colors, blue above and red
 * below, on a frame with a lid cut in clouds, tassels at its corners.
 */
export interface Chorong {
  /** What it hangs from. */
  from: Pt;
  cord: number;
  size: number;
  ink: string;
}
const BLUE = { lit: "#a9d4ff", base: "#3f7fe0", deep: "#1c3f94" },
  RED = { lit: "#ffb49a", base: "#ee4a40", deep: "#9a1c30" },
  WOOD = { lit: "#ffe9a8", base: "#d99a34", deep: "#7e4a14" };
const HALF = 9.4;

export function chorong(
  k: Kit,
  name: string,
  { from: [x, y], cord, size, ink }: Chorong,
) {
  /** Lit from inside: palest in the middle, its own color at the edges. */
  const silk = (
    id: string,
    { lit: pale, base, deep }: typeof BLUE,
    d: string,
  ) =>
    `<path d="${d}" fill="${k.linear(
      `${name}${id}`,
      [-HALF, 0, HALF, 0],
      [
        [0, deep],
        [0.2, base],
        [0.5, pale],
        [0.8, base],
        [1, deep],
      ],
    )}"/>`;
  const frame = (d: string) =>
    path(
      d,
      k.linear(
        `${name}wood`,
        [-10, 0, 10, 0],
        [
          [0, WOOD.lit],
          [0.4, WOOD.base],
          [1, WOOD.deep],
        ],
      ),
      ` stroke="${ink}" stroke-width="1.5"`,
    );
  const tassel = (at: number, long: number) =>
    line(`M${at} 22V${22 + long}`, ink, 3.4) +
    line(`M${at} 22V${22 + long}`, "#ffcf52", 1.8) +
    dot(at, 22.6, 1.4, 1.4, "#fff0b4");
  return group(
    line(`M0 ${-cord}V0`, ink, 2.6) +
      line(`M0 ${-cord}V0`, WOOD.base, 1.1) +
      tassel(-6.8, 7) +
      tassel(6.8, 7) +
      tassel(0, 9.4) +
      `<path d="M${-HALF} 3H${HALF}V21H${-HALF}Z" fill="${ink}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` +
      lit(
        silk("up", BLUE, `M${-HALF} 3H${HALF}V12.4H${-HALF}Z`) +
          silk("low", RED, `M${-HALF} 12H${HALF}V21H${-HALF}Z`) +
          flat(
            "M-4.4 12.4Q-4.4 6 0 5Q4.4 6 4.4 12.4Q4.4 18 0 19Q-4.4 18 -4.4 12.4Z",
            "#fff6c8",
            0.5,
          ),
        "#ffd98a",
        "pulse",
      ) +
      line("M-4.8 3V21M4.8 3V21", ink, 0.9, 0.55) +
      line("M-9.4 12.2H9.4", "#ffe08a", 1) +
      frame(
        "M-11 3.6Q-12 0.4 -9 0Q-7 -3.4 0 -3.4Q7 -3.4 9 0Q12 0.4 11 3.6Q0 5 -11 3.6Z",
      ) +
      frame("M-10.6 20.4Q0 22 10.6 20.4L9.4 23.4Q0 25 -9.4 23.4Z"),
    `translate(${x} ${y + cord}) scale(${size})`,
  );
}
