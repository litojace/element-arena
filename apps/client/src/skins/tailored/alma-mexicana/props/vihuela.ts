import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * The mariachi's vihuela: a small five-stringed guitar with a deep, bulging
 * back. Drawn with its sound hole at (0, 0) and the neck running to the right.
 */
export interface Vihuela {
  at: Pt;
  /** Which way the neck points, in degrees: 0 to the right, -90 up. */
  points: number;
  size?: number;
  /** How much of its length is seen: 1 face on, less when it points away. */
  seen?: number;
  ink: string;
}
const WOOD = { lit: "#ffd992", base: "#e59a45", deep: "#a4561f" },
  ROSE = "#6b2c1a",
  PEARL = "#fff3d6";
const BODY =
  "M13.4 -7.6Q7 -9.6 2.6 -9Q-1.4 -8.6 -5 -11.4Q-10 -14.6 -16 -11.6Q-22 -7.6 -22 0Q-22 7.6 -16 11.6Q-10 14.6 -5 11.4Q-1.4 8.6 2.6 9Q7 9.6 13.4 7.6Q16 4.4 16 0Q16 -4.4 13.4 -7.6Z";
/** Where the neck ends and the head begins. */
const NUT = 39;

export const vihuela = (
  k: Kit,
  { at: [x, y], points, size = 1, seen = 1, ink }: Vihuela,
) => {
  const strings = [-1.5, 0, 1.5];
  const neck =
    path(
      `M12 -2.7H${NUT}V2.7H12Z`,
      k.linear(
        "neck",
        [0, -3, 0, 3],
        [
          [0, "#a8582c"],
          [1, ROSE],
        ],
      ),
      ` stroke="${ink}" stroke-width="1.8"`,
    ) +
    line("M20 -2V2M25 -2V2M30 -2V2M35 -2V2", PEARL, 0.8, 0.8) +
    path(
      `M${NUT - 0.6} -3.2L${NUT + 11} -4.8Q${NUT + 13.4} 0 ${NUT + 11} 4.8L${NUT - 0.6} 3.2Z`,
      WOOD.deep,
      ` stroke="${ink}" stroke-width="1.8"`,
    ) +
    [2.8, 7.4]
      .map(
        (peg) =>
          dot(NUT + peg, -5.4, 1.4, 1.4, PEARL) +
          dot(NUT + peg, 5.4, 1.4, 1.4, PEARL),
      )
      .join("");
  const body = k.form(
    BODY,
    k.radial(
      "top",
      [-9, -7, 30],
      [
        [0, WOOD.lit],
        [0.5, WOOD.base],
        [1, WOOD.deep],
      ],
    ),
    line(BODY, ROSE, 5.4) +
      line(BODY, PEARL, 3.4, 0.9) +
      line(BODY, ROSE, 1.8) +
      line("M-15 -7Q-12 -10.4 -8 -9", "#fff6d8", 1.6, 0.8),
  );
  const face =
    dot(0, 0, 5.6, 5.6, PEARL) +
    dot(0, 0, 4.9, 4.9, "#1fa79a") +
    dot(0, 0, 3.8, 3.8, "#2d120d") +
    path("M-14.6 -4.4H-12V4.4H-14.6Z", ROSE, ' stroke="none"') +
    line(
      strings.map((s) => `M-13 ${s}H${NUT}`).join(""),
      "#fffaf0",
      0.6,
      0.95,
    ) +
    flat("M4.6 4.4Q8 4 10.8 6.8Q7 8 4 7.6Z", ROSE, 0.85);
  return group(
    neck + body + face,
    `translate(${x} ${y}) rotate(${points}) scale(${+(size * seen).toFixed(2)} ${size})`,
  );
};
