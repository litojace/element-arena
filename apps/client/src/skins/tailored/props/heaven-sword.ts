import {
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
 * Lê Lợi's sword, Thuận Thiên, which the Golden Turtle takes back in the Lake
 * of the Returned Sword: a straight blade with a gold line down it, a cloud
 * guard, and the jade set in its hilt.
 */
const STEEL = { lit: "#ffffff", base: "#cfe2ee", deep: "#7f9db4" },
  GOLD = { lit: "#fff0a8", base: "#f0b63a", deep: "#a86a14" },
  JADE = { lit: "#b6f5cf", base: "#3fb882" };
/**
 * From the end of its hilt to its point. Its cord hangs plumb in the picture;
 * on an arm the rig turns out, `trails`, back from the blade, which is down by then.
 */
export function heavenSword(k: Kit, foot: Pt, tip: Pt, trails = false) {
  const long = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]),
    turn = (Math.atan2(tip[1] - foot[1], tip[0] - foot[0]) * 180) / Math.PI,
    GUARD = 25,
    n = (v: number) => +v.toFixed(1);
  const blade = `M${GUARD} -5H${n(long - 11)}Q${n(long - 4)} -4 ${n(long)} 0Q${n(long - 4)} 4 ${n(long - 11)} 5H${GUARD}Z`;
  return group(
    // The red cord and its tassel.
    group(
      line("M0 0V8", "#7d1118", 3) +
        line("M0 0V8", "#e2302b", 1.4) +
        path("M-2 7H2L3.2 14.4H-3.2Z", "#d8262c", ' stroke-width="1.5"') +
        line("M-1 9V13.4M1 9V13.4", "#8d1420", 0.9),
      `rotate(${trails ? 90 : (-turn).toFixed(1)})`,
    ) +
      k.form(
        blade,
        k.linear(
          "blade",
          [0, -5, 0, 5],
          [
            [0, STEEL.lit],
            [0.48, STEEL.base],
            [0.52, STEEL.deep],
            [1, STEEL.base],
          ],
        ),
        "",
      ) +
      lit(
        line(`M${GUARD + 4} 0H${n(long - 9)}`, GOLD.lit, 1.8),
        "#ffe27a",
        "pulse",
      ) +
      path(
        "M4 -3.4H24V3.4H4Z",
        k.linear(
          "hilt",
          [0, -4, 0, 4],
          [
            [0, "#ff7a5c"],
            [0.5, "#c02430"],
            [1, "#74101c"],
          ],
        ),
        ' stroke-width="1.8"',
      ) +
      line("M8 -3.4L11 3.4M13 -3.4L16 3.4M18 -3.4L21 3.4", GOLD.base, 1.2) +
      // The guard's ends curl like clouds.
      path(
        "M22.6 0Q21.6 -5 23.4 -8.4Q20.6 -12.6 25 -13Q29.4 -12 27.8 -7.4Q29.4 -4 28.6 0Q29.4 4 27.8 7.4Q29.4 12 25 13Q20.6 12.6 23.4 8.4Q21.6 5 22.6 0Z",
        GOLD.base,
        ' stroke-width="1.8"',
      ) +
      line("M24.4 -10.6Q26.4 -4 25.4 0", GOLD.lit, 1.4) +
      dot(2.4, 0, 5.4, 5.4, GOLD.deep) +
      dot(2.4, 0, 4.4, 4.4, JADE.base) +
      flat("M-.6 -1.4Q.6 -3.6 3 -3.4Q1 -2.4 -.6 -1.4Z", JADE.lit),
    `translate(${foot.join(" ")}) rotate(${turn.toFixed(1)})`,
  );
}
