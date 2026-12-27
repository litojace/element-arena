import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * The yellow apricot (mai vàng) the South keeps for Tết: five round petals,
 * a tuft of stamens, round buds and coppery young leaves on a bare twig.
 */
export interface Blossom {
  at: Pt;
  size: number;
  turn?: number;
}
const PETAL = { lit: "#fff59a", base: "#ffd62e", deep: "#e79a12" },
  WOOD = { base: "#8a5a34", ink: "#4a2a18" };
export const blossom = (k: Kit, { at, size, turn = 0 }: Blossom, i = 0) => {
  const petal =
    "M0 1C-4 -2 -7.4 -7 -5.4 -11.4Q-3 -14.6 0 -12.8Q3 -14.6 5.4 -11.4C7.4 -7 4 -2 0 1Z";
  const petals = [0, 72, 144, 216, 288]
    .map((a) =>
      group(
        path(
          petal,
          k.radial(
            "maipetal",
            [0, 0, 14],
            [
              [0, PETAL.deep],
              [0.42, PETAL.base],
              [1, PETAL.lit],
            ],
          ),
          ' stroke="#8a4a0c" stroke-width="1.5"',
        ) + line("M0 -3V-8.4", PETAL.deep, 1, 0.7),
        `rotate(${a})`,
      ),
    )
    .join("");
  const stamens = Array.from({ length: 8 }, (_, j) => {
    const a = (j / 8) * Math.PI * 2 + 0.3;
    return [Math.cos(a) * 4.4, Math.sin(a) * 4.4].map((v) => +v.toFixed(1));
  });
  return group(
    petals +
      line(stamens.map(([x, y]) => `M0 0L${x} ${y}`).join(""), "#d8641a", 0.9) +
      lit(
        stamens.map(([x, y]) => dot(x, y, 1.2, 1.2, "#ff8a1a")).join(""),
        "#ffb347",
        "pulse",
        i % 2,
      ) +
      dot(0, 0, 1.7, 1.7, "#b84a12"),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
};
export const bud = ([x, y]: Pt, size = 1) =>
  group(
    path(
      "M0 3.6Q-4.4 1.6 -3.4 -2.4Q-1.6 -5.4 0 -5.8Q1.6 -5.4 3.4 -2.4Q4.4 1.6 0 3.6Z",
      PETAL.base,
      ' stroke="#8a4a0c" stroke-width="1.5"',
    ) +
      path(
        "M0 4Q-4.2 3 -3.6 -.4Q-1.4 1.4 0 .4Q1.4 1.4 3.6 -.4Q4.2 3 0 4Z",
        "#7fae3e",
        ' stroke="#3c5a1a" stroke-width="1"',
      ),
    `translate(${x} ${y}) scale(${size})`,
  );
export const youngLeaf = ([x, y]: Pt, turn: number) =>
  group(
    path(
      "M0 0Q-4.4 -6 0 -14Q4.4 -6 0 0Z",
      "#b7c84a",
      ' stroke="#4c5a1c" stroke-width="1.4"',
    ) + line("M0 -1.6V-10.6", "#7a4a24", 1, 0.8),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const twig = (d: string) =>
  line(d, WOOD.ink, 4.6) + line(d, WOOD.base, 2.4);
