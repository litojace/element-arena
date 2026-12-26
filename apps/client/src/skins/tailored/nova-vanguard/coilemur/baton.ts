import {
  airLight,
  dot,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { CARBON, FLAME, INK, LANE, SILVER } from "./cloth";

/** The relay baton: a coil of light turns in a clear tube between two caps. */
export const baton = (k: Kit, long: number) => {
  const from = -long * 0.42,
    to = -long + 6,
    turns = 5,
    step = (to - from) / turns;
  const coil = (way: 1 | -1) =>
    Array.from({ length: turns }, (_, i) => {
      const y = from + step * (i + (way === 1 ? 0 : 0.5));
      return `M${-6 * way} ${y.toFixed(1)}Q0 ${(y + step * 0.6).toFixed(1)} ${6 * way} ${(y + step * 0.5).toFixed(1)}`;
    }).join("");
  const cap = (y: number) =>
    path(
      `M-7.6 ${y - 3.4}Q0 ${y - 1.4} 7.6 ${y - 3.4}V${y + 3}Q0 ${y + 5} -7.6 ${y + 3}Z`,
      SILVER.mid,
      ' stroke-width="1.8"',
    ) + line(`M-5.4 ${y - 0.4}Q0 ${y + 1.2} 5.4 ${y - 0.4}`, SILVER.lit, 1.4);
  return (
    airLight(
      0,
      (from + to) / 2,
      22,
      k.radial(
        "air",
        [0, (from + to) / 2, 22],
        [
          [0.2, LANE, 0.5],
          [1, LANE, 0],
        ],
      ),
    ) +
    line(`M0 -1V${from}`, INK, 9.4) +
    line(`M0 -1V${from}`, CARBON.base, 6.4) +
    line(`M-1.8 -2V${from + 3}`, CARBON.light, 1.2, 0.9) +
    k.form(
      `M-7 ${from}V${to}H7V${from}Z`,
      k.linear(
        "tube",
        [-7, 0, 7, 0],
        [
          [0, "#e9fdff"],
          [0.5, "#8fdcec"],
          [1, "#3a9ab4"],
        ],
      ),
      line(coil(-1), "#2f8ea6", 2) +
        lit(line(coil(1), "#ffffff", 3) + line(coil(1), LANE, 1.2), LANE),
    ) +
    cap(from) +
    cap(to) +
    group(
      dot(0, 0, 4.4, 3.6, INK) + dot(0, 0, 3, 2.4, FLAME.base),
      `translate(0 ${to - 5})`,
    ) +
    dot(0, 1, 5.6, 4, INK) +
    dot(0, 0.8, 4, 2.6, FLAME.base)
  );
};
