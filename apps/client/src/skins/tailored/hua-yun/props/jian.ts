import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A straight sword (jian) in its lacquered scabbard, mounts of brass, a tassel
 * on a jade ring at the end of the hilt.
 */
const BRASS = { lit: "#fff0b4", base: "#dba83e", deep: "#7f5216" },
  JADE = { lit: "#c6f7de", base: "#3fae8c", deep: "#17604e" };
export const jian = (
  k: Kit,
  { from, to, ink }: { from: Pt; to: Pt; ink: string },
) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
    turn = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI,
    n = (v: number) => +v.toFixed(1);
  // Drawn along the x axis: the pommel at 0, the scabbard's foot at `long`.
  const mount = (x: number, w: number) =>
    path(
      `M${n(x)} -5.4H${n(x + w)}V5.4H${n(x)}Z`,
      BRASS.base,
      ` stroke="${ink}" stroke-width="1.6"`,
    ) + line(`M${n(x + 1.4)} -3H${n(x + w - 1.4)}`, BRASS.lit, 1.3);
  return group(
    // It hangs plumb, whichever way the sword is slung.
    group(
      line("M0 2V8", ink, 3) +
        line("M0 2V8", BRASS.base, 1.4) +
        dot(0, 10.6, 4, 4, ink) +
        dot(0, 10.6, 3, 3, JADE.base) +
        dot(-0.8, 9.6, 1, 0.9, JADE.lit) +
        k.form(
          "M-2.6 14.4H2.6Q4.8 22 4 29Q0 31 -4 29Q-4.8 22 -2.6 14.4Z",
          k.linear(
            "tassel",
            [-4, 0, 4, 0],
            [
              [0, JADE.lit],
              [0.45, JADE.base],
              [1, JADE.deep],
            ],
          ),
          line("M-1.4 17L-2 28M1.4 17L2 28", JADE.deep, 0.9, 0.8),
        ),
      `rotate(${n(-turn)})`,
    ) +
      k.form(
        `M26 -4.6H${n(long - 3)}Q${n(long)} -4 ${n(long)} 0Q${n(long)} 4 ${n(long - 3)} 4.6H26Z`,
        k.linear(
          "scabbard",
          [0, -5, 0, 5],
          [
            [0, "#8a4a48"],
            [0.4, "#4c1f2c"],
            [1, "#220c18"],
          ],
        ),
        line(`M28 -2.2H${n(long - 9)}`, "#ffffff", 1.1, 0.45),
      ) +
      mount(28, 5) +
      mount(long * 0.62, 4.4) +
      mount(long - 7, 6) +
      k.form(
        "M3 -3.2H20V3.2H3Z",
        k.linear(
          "hilt",
          [0, -3, 0, 3],
          [
            [0, "#7fa0dc"],
            [0.5, "#35508f"],
            [1, "#182a57"],
          ],
        ),
        line("M6 -3L8 3M10 -3L12 3M14 -3L16 3", BRASS.lit, 1, 0.8),
      ) +
      path(
        "M19.6 -8.6Q24 -7.6 26.4 -4.6V4.6Q24 7.6 19.6 8.6Q21.4 4 21 0Q21.4 -4 19.6 -8.6Z",
        BRASS.base,
        ` stroke="${ink}" stroke-width="1.7"`,
      ) +
      line("M22.6 -5Q23.6 -2 23.6 1", BRASS.lit, 1.2) +
      path(
        "M4 -4.6Q-3.6 -5 -3.6 0Q-3.6 5 4 4.6Z",
        BRASS.base,
        ` stroke="${ink}" stroke-width="1.6"`,
      ),
    `translate(${from.join(" ")}) rotate(${n(turn)})`,
  );
};
