import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** What a bowl of matcha is made with: the bowl, and the bamboo whisk. */
const GLAZE = {
    lit: "#a98d86",
    base: "#4b3a40",
    deep: "#21161f",
    run: "#e6cfae",
  },
  TEA = { lit: "#e2f7a0", base: "#9ccc3c", deep: "#5d8a1e" },
  BAMBOO = { ink: "#5a4416", base: "#ecd693", lit: "#fff8d6", deep: "#b0924a" };

/**
 * A chawan, thrown by hand: a dark glaze that a pale one runs down over, a
 * bare foot, and green froth in it. (0, 0) is the middle of its mouth.
 */
export const teaBowl = (k: Kit, [x, y]: Pt, size = 1) =>
  group(
    // Its steam, thin as it is.
    line(
      "M-3.6 -7Q-6.4 -10.4 -3.6 -13.4Q-1 -16.4 -3.4 -19.6M3.4 -6.4Q6 -9.4 3.6 -12.4Q1.4 -15 3.6 -17.6",
      "#ffffff",
      1.7,
      0.75,
    ) +
      k.form("M-4.6 11.6H4.6L4 14.4H-4Z", "#b98a62", "") +
      k.form(
        "M-11.4 0Q-11.8 7 -7.4 10.8Q-4 12.8 0 12.8Q4 12.8 7.4 10.8Q11.8 7 11.4 0Q0 4.4 -11.4 0Z",
        k.linear(
          "glaze",
          [-11, 0, 11, 8],
          [
            [0, GLAZE.base],
            [0.26, GLAZE.lit],
            [0.52, GLAZE.base],
            [1, GLAZE.deep],
          ],
        ),
        flat(
          "M-13 -2H13V4Q10.6 8.4 8.4 4.6Q6.4 2.8 4.6 6.4Q2.6 10 0.8 5.8Q-1.2 3.4 -3.2 5.2Q-5.6 8.8 -7.4 4.8Q-9 2.6 -13 4Z",
          GLAZE.run,
          0.92,
        ),
      ) +
      path(
        "M-11.4 0A11.4 3.6 0 1 0 11.4 0A11.4 3.6 0 1 0 -11.4 0Z",
        GLAZE.deep,
      ) +
      path(
        "M-9.4 0.5A9.4 2.7 0 1 0 9.4 0.5A9.4 2.7 0 1 0 -9.4 0.5Z",
        TEA.base,
        ` stroke="${TEA.deep}" stroke-width="0.9"`,
      ) +
      dot(-2.6, 0, 4.4, 1.2, TEA.lit, 0.9) +
      dot(4.6, 1.2, 1.3, 0.6, TEA.lit) +
      dot(-6.6, 1.1, 0.8, 0.5, "#ffffff", 0.8),
    `translate(${x} ${y}) scale(${size})`,
  );

/**
 * A chasen, cut from one piece of bamboo: a short handle, a dark thread woven
 * round its neck, and fine tines that swell out and close in again.
 */
export const teaWhisk = (k: Kit, foot: Pt, tip: Pt, wide = 1) => {
  const long = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]),
    turn =
      (Math.atan2(tip[1] - foot[1], tip[0] - foot[0]) * 180) / Math.PI + 90,
    n = (v: number) => +v.toFixed(1),
    neck = -long * 0.4,
    end = -long;
  const tines = `M-3.4 ${n(neck)}Q-11.6 ${n(neck - 4)} -11 ${n(end + 9)}Q-10 ${n(end + 1.6)} -4 ${n(end + 1)}Q0 ${n(end - 1)} 4 ${n(end + 1)}Q10 ${n(end + 1.6)} 11 ${n(end + 9)}Q11.6 ${n(neck - 4)} 3.4 ${n(neck)}Z`;
  const fine = [-0.78, -0.48, -0.16, 0.16, 0.48, 0.78]
    .map((u) =>
      smooth(
        [
          [n(u * 3.4), n(neck)],
          [n(u * 10.6), n(neck - 7)],
          [n(u * 8.4), n(end + 1.6)],
        ],
        false,
      ),
    )
    .join("");
  return group(
    k.form(
      tines,
      BAMBOO.base,
      // Green with tea at the end.
      flat(
        `M-12 ${n(end - 3)}H12V${n(end + 6)}Q0 ${n(end + 9)} -12 ${n(end + 6)}Z`,
        TEA.base,
        0.75,
      ) +
        line(fine, BAMBOO.deep, 1.1) +
        line(`M-7.4 ${n(neck - 7)}L-7.6 ${n(end + 8)}`, BAMBOO.lit, 1.4, 0.9),
    ) +
      k.form(
        `M-3.6 1Q0 2.4 3.6 1V${n(neck)}H-3.6Z`,
        k.linear(
          "bamboo",
          [-4, 0, 4, 0],
          [
            [0, BAMBOO.deep],
            [0.35, BAMBOO.lit],
            [1, BAMBOO.base],
          ],
        ),
        line(
          `M-3 ${n(neck * 0.42)}Q0 ${n(neck * 0.42 + 1.4)} 3 ${n(neck * 0.42)}`,
          BAMBOO.ink,
          1,
          0.7,
        ),
      ) +
      line(
        `M-3.6 ${n(neck)}Q0 ${n(neck + 1.6)} 3.6 ${n(neck)}`,
        "#2b2130",
        3.2,
      ),
    `translate(${foot.join(" ")}) rotate(${n(turn)}) scale(${wide} 1)`,
  );
};
