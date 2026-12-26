import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * The dragon's pearl (longzhu) that leads the dance: a round lantern of pale
 * silk in a gold ring, three silk flames licking up from it and a red tassel.
 */
const FLAME =
  "M0 0Q-5.4 -5 -2.6 -10.6Q-1.4 -8 .6 -8.6Q.4 -13 4 -15.6Q3.4 -10.6 5.6 -7.6Q7 -3 0 0Z";
export interface DragonPearl {
  at: Pt;
  r: number;
  ink: string;
}
export const dragonPearl = (k: Kit, { at: [x, y], r, ink }: DragonPearl) => {
  const flame = (turn: number, size: number, fill: string) =>
    group(
      path(
        FLAME,
        fill,
        ` stroke="${ink}" stroke-width="${(1.9 / size).toFixed(2)}"`,
      ),
      `rotate(${turn}) translate(0 ${-r + 2}) scale(${size})`,
    );
  return group(
    flame(-52, 0.86, "#e8412c") +
      flame(52, 0.86, "#e8412c") +
      flame(0, 1.05, "#ff7a2e") +
      lit(
        k.form(
          `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
          k.radial(
            "pearl",
            [-r * 0.3, -r * 0.4, r * 1.5],
            [
              [0, "#ffffff"],
              [0.45, "#fff0b4"],
              [0.8, "#ffc14a"],
              [1, "#e07a1e"],
            ],
          ),
          // The cloud curl on it.
          line(
            `M${-r * 0.56} ${r * 0.34}Q${-r * 0.1} ${r * 0.82} ${r * 0.46} ${r * 0.4}Q${r * 0.78} ${-r * 0.1} ${r * 0.3} ${-r * 0.24}Q${-r * 0.06} ${-r * 0.2} ${r * 0.06} ${r * 0.14}`,
            "#e0641e",
            1.7,
            0.85,
          ) + dot(-r * 0.36, -r * 0.44, r * 0.24, r * 0.17, "#ffffff"),
        ),
        "#ffd76a",
      ) +
      // Where it is set on the pole.
      path(
        `M-4.6 ${r - 1.6}Q0 ${r + 1} 4.6 ${r - 1.6}L3 ${r + 4}H-3Z`,
        "#d3262b",
        ` stroke="${ink}" stroke-width="1.6"`,
      ),
    `translate(${x} ${y})`,
  );
};
