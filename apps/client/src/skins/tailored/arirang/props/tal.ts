import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A tal, a mask of alder wood from the Hahoe village dance: the nobleman,
 * whose eyes, brows and cheeks all laugh, its chin a piece of its own so that
 * it laughs with the dancer. Painted and rubbed smooth, cheerful to look at.
 */
const WOOD = { lit: "#ffc98c", base: "#d06f38", deep: "#7a3018" },
  CUT = "#5a2714";
const FACE =
  "M-15.6 -14Q-13.6 -22 0 -22.4Q13.6 -22 15.6 -14Q20.4 -4 17 5Q12 9.4 0 9.6Q-12 9.4 -17 5Q-20.4 -4 -15.6 -14Z";
const CHIN = "M-15 7Q0 11.4 15 7Q13 18 0 19.6Q-13 18 -15 7Z";
export interface Tal {
  at: Pt;
  turn: number;
  size: number;
  /** How much of its width is seen from here. */
  wide?: number;
}
export function tal(k: Kit, { at, turn, size, wide = 1 }: Tal) {
  const wood = (name: string) =>
    k.radial(
      name,
      [-5, -10, 32],
      [
        [0, WOOD.lit],
        [0.42, WOOD.base],
        [1, WOOD.deep],
      ],
    );
  const twice = (d: (way: 1 | -1) => string) => d(-1) + d(1);
  return group(
    k.form(
      CHIN,
      k.radial(
        "chin",
        [-4, 10, 20],
        [
          [0, WOOD.lit],
          [0.5, WOOD.base],
          [1, WOOD.deep],
        ],
      ),
      line("M-4 17Q0 18.4 4 17", CUT, 1.1, 0.6),
    ) +
      `<path d="M-14.6 7Q0 11.6 14.6 7L13.6 9.8Q0 14.2 -13.6 9.8Z" fill="${CUT}"/>` +
      k.form(
        FACE,
        wood("face"),
        // Laughing eyes and their brows, cut deep.
        line(
          twice((w) => `M${w * 3.6} -4.6Q${w * 8} -9.6 ${w * 12.8} -4.4`),
          CUT,
          2.5,
        ) +
          line(
            twice((w) => `M${w * 3} -10.6Q${w * 8} -16.4 ${w * 13.6} -10.4`),
            CUT,
            1.9,
            0.9,
          ) +
          line(
            twice((w) => `M${w * 13.2} -1.8Q${w * 15} 0 ${w * 14.6} 2.6`),
            CUT,
            1,
            0.7,
          ) +
          // Its cheeks, rouged.
          twice((w) => dot(w * 9.2, 1.6, 4, 3.4, "#e23f30", 0.6)) +
          twice((w) => dot(w * 9.2 - 1, 0.4, 1.6, 1.2, "#ffe0b4", 0.8)) +
          flat("M-2 -6Q0 -7 2 -6L4 1.6Q0 4.4 -4 1.6Z", WOOD.lit, 0.75) +
          line("M-4 1.4Q0 4.6 4 1.4", CUT, 1.4, 0.85) +
          line("M-11.4 4.6Q0 9.4 11.4 4.6", CUT, 1.4) +
          line("M-5 -19.6Q0 -21.2 5 -19.6", WOOD.deep, 1, 0.6),
      ),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${(size * wide).toFixed(2)} ${size})`,
  );
}
