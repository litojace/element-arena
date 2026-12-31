import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * A chochin that has come to life, as in the old picture scrolls (chōchin
 * obake): a red paper lantern on bamboo hoops, here a merry one, that winks
 * and puts out the tip of its tongue.
 */
const PAPER = { lit: "#ffd98a", base: "#f2553a", deep: "#a81e22" },
  LACQUER = { lit: "#7a7088", base: "#2b2433" };
const HALF = 14,
  TOP = 9,
  FOOT = 41;
const BARREL = `M-9 ${TOP}Q${-HALF - 3} ${TOP + 7} ${-HALF - 1} 25Q${-HALF - 3} ${FOOT - 7} -9 ${FOOT}H9Q${HALF + 3} ${FOOT - 7} ${HALF + 1} 25Q${HALF + 3} ${TOP + 7} 9 ${TOP}Z`;
const hoops = [13.6, 18.6, 24, 29.6, 35, 39].map((y) => {
  const w = HALF + 2 - Math.abs(y - 25) ** 2 * 0.026;
  return `M${-w.toFixed(1)} ${y}Q0 ${y + 3} ${w.toFixed(1)} ${y}`;
});
const face = (ink: string) =>
  dot(6, 21.4, 4.6, 5, "#ffffff") +
  dot(5.6, 22, 2.9, 3.4, "#231a2c") +
  dot(4.6, 20.6, 1.1, 1.2, "#ffffff") +
  line("M-9.6 23Q-6.4 18.8 -3 23", ink, 2) +
  dot(-8.6, 27.2, 2, 1.2, "#ffb09a", 0.85) +
  dot(9.8, 27.6, 2, 1.2, "#ffb09a", 0.85) +
  path(
    "M-4 29Q0 31 5 28.6Q5 34 1.2 34.4Q-3.4 34.4 -4 29Z",
    "#6a1220",
    ` stroke="${ink}" stroke-width="1.3"`,
  ) +
  path(
    "M-0.8 32.4Q2 30.8 4.2 32Q5.4 38.4 2.2 38.6Q-0.8 38.2 -0.8 32.4Z",
    "#ff8fa0",
    ` stroke="${ink}" stroke-width="1.2"`,
  );
export interface WinkingLantern {
  /** The end of what it hangs from. */
  from: Pt;
  size: number;
  ink: string;
  /** Seen from behind it has no face. */
  back?: boolean;
}
export const winkingLantern = (
  k: Kit,
  { from: [x, y], size, ink, back = false }: WinkingLantern,
) => {
  const cap = (d: string) =>
    path(d, LACQUER.base, ` stroke="${ink}" stroke-width="1.6"`);
  return group(
    airLight(
      0,
      25,
      30,
      k.radial(
        "chochinair",
        [0, 25, 30],
        [
          [0.35, "#ff9d5a", 0.55],
          [1, "#ff7a3a", 0],
        ],
      ),
    ) +
      line("M-6 5.4V2Q0 -3.4 6 2V5.4", ink, 3) +
      lit(
        path(
          BARREL,
          k.radial(
            "chochin",
            [-1, 25, 20],
            [
              [0, PAPER.lit],
              [0.42, PAPER.base],
              [1, PAPER.deep],
            ],
          ),
          ` stroke="${ink}" stroke-width="2"`,
        ),
        "#ff9d5a",
      ) +
      line(hoops.join(""), PAPER.deep, 1.3, 0.7) +
      (back ? "" : face(ink)) +
      cap(
        `M-9.6 ${TOP - 4}H9.6L10.4 ${TOP + 1}Q0 ${TOP + 3.4} -10.4 ${TOP + 1}Z`,
      ) +
      cap(
        `M-10.4 ${FOOT - 1}Q0 ${FOOT + 1.4} 10.4 ${FOOT - 1}L9.4 ${FOOT + 4}Q0 ${FOOT + 6} -9.4 ${FOOT + 4}Z`,
      ) +
      flat(
        `M-8 ${TOP - 3}H-1V${TOP - 1.8}H-8ZM-8.4 ${FOOT + 1.6}L-1 ${FOOT + 2.6}V${FOOT + 3.8}L-8 ${FOOT + 2.8}Z`,
        LACQUER.lit,
        0.9,
      ),
    `translate(${x} ${y}) scale(${size})`,
  );
};
