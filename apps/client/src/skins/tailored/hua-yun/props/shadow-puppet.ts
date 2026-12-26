import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A shadow puppet (piying): a little opera figure in profile, cut from thin
 * hide that the light shines through, painted and pierced, one arm on a joint.
 * Three rods run down from its neck and its hands to `grip`.
 */
const HIDE = { lit: "#ffe39c", base: "#f0a93a", deep: "#a3541a" },
  RED = "#d5372b",
  BLUE = "#2f62b4",
  ROD = "#f1dfb4";
export const shadowPuppet = (
  k: Kit,
  {
    neck: [x, y],
    grip,
    ink,
    way = 1,
  }: { neck: Pt; grip: Pt; ink: string; way?: 1 | -1 },
) => {
  const at = (dx: number, dy: number) => `${x + dx * way} ${y + dy}`,
    end = grip.join(" ");
  const rods = `M${at(1, 2)}L${end}M${at(-12, 6)}L${end}M${at(9, 15)}L${end}`;
  // Cut through the hide in curls of cloud: the light comes through gold.
  const cloud = "M-2.6 1.4Q-3.4 -1.6 -0.4 -1.8Q2 -3.4 3 -0.6Q3.4 1.6 0.8 1.4";
  const pierced = [
    [-2, 9.6],
    [3.4, 15.4],
    [-3.6, 19.4],
  ]
    .map(([dx, dy]) =>
      group(line(cloud, HIDE.lit, 1.5), `translate(${dx} ${dy})`),
    )
    .join("");
  return (
    line(rods, ink, 3) +
    line(rods, ROD, 1.4) +
    group(
      // The robe, wide at the hem, and two small boots.
      k.form(
        "M-7 27H-1V31.6H-9.6Q-9.6 28.6 -7 27ZM2 27H8V31.6H-0.6Q-0.6 28.6 2 27Z",
        ink,
        "",
      ) +
        k.form(
          "M-4.6 1Q0 -1.4 5 1.4Q8 12 10.4 27.6Q0 31 -9.6 27.6Q-7.6 12 -4.6 1Z",
          k.linear(
            "robe",
            [-9, 0, 10, 26],
            [
              [0, "#ff8c62"],
              [0.5, RED],
              [1, "#93201c"],
            ],
          ),
          flat("M-9 24.6Q0 28 10 24.4L10.6 28Q0 31.4 -10 28Z", BLUE) +
            line("M-8.8 24.2Q0 27.6 10 24", HIDE.lit, 1.2) +
            pierced,
        ) +
        // The arm on its joint, reaching to its rod.
        k.form(
          "M-2 3Q-7 2.4 -13 5.4L-11.6 9.4Q-6 8.4 0.6 9.4Q3.4 5 -2 3Z",
          BLUE,
          dot(-1, 6, 1.2, 1.2, HIDE.lit),
        ) +
        // The face, clear hide, and its headdress with a tassel.
        k.form(
          "M-4 0Q-7.4 -1.4 -6.4 -4.4L-8.6 -6.4L-6.6 -8Q-6.4 -13 0 -13Q6 -12.6 5.4 -6Q5 -1 1.4 0.4Z",
          k.linear(
            "face",
            [-7, -10, 5, 0],
            [
              [0, "#fff2c8"],
              [1, HIDE.base],
            ],
          ),
          line("M-5.4 -7.6L-2.2 -8.2", ink, 1.5) +
            dot(-3.4, -2.8, 0.8, 0.7, RED),
        ) +
        k.form(
          "M-6.8 -9.6Q-7 -15 -3 -17.4Q-1 -21 2.4 -18.4Q8.4 -16 7 -7L3.4 -5.6Q3 -9.6 -6.8 -9.6Z",
          HIDE.base,
          line("M-5.4 -11.6Q1 -12.6 5.4 -8.6", RED, 1.8) +
            dot(0.6, -15.4, 1.3, 1.3, ink),
        ),
      `translate(${x} ${y}) scale(${way} 1)`,
    )
  );
};
