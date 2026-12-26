import {
  dot,
  group,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD, INK, SCARF } from "./cloth";

/**
 * A hairpin over the left temple: a star of gold on a silk rosette, with three
 * strings of beads that swing under it.
 */
const points = (count: number, out: number, dip: number, turn = 0) =>
  Array.from({ length: count * 2 }, (_, i): Pt => {
    const a = turn + (i / count) * Math.PI,
      r = i % 2 ? dip : out;
    return [Math.sin(a) * r, -Math.cos(a) * r];
  });
const beads = ([x, y]: Pt, count: number) =>
  Array.from({ length: count }, (_, i) => y + 4 + i * 4.6)
    .map(
      (at) =>
        dot(x, at, 2.3, 2.3, INK) +
        dot(x, at, 1.5, 1.5, GOLD.base) +
        dot(x - 0.5, at - 0.5, 0.5, 0.5, "#ffffff"),
    )
    .join("") +
  dot(x, y + 4 + count * 4.6, 2.6, 2.6, INK) +
  dot(x, y + 4 + count * 4.6, 1.7, 1.7, SCARF.base);
const STAR = `M${points(5, 9.6, 4.6)
  .map((p) => p.map((v) => v.toFixed(1)).join(" "))
  .join("L")}Z`;
const AT: Record<RedesignView, readonly [x: number, y: number, turn: number]> =
  {
    down: [137, 61, 14],
    left: [113, 60, 8],
    up: [63, 61, -14],
  };
export const starPin = (dir: RedesignView) => (k: Kit) => {
  const [x, y, turn] = AT[dir];
  return group(
    [
      [-5.4, 7],
      [0, 9],
      [5.4, 7],
    ]
      .map(([bx, by], i) => beads([bx, by], i === 1 ? 2 : 1))
      .join("") +
      group(
        path(
          smooth(points(8, 11.6, 9)),
          k.radial(
            "rosette",
            [-2, -3, 13],
            [
              [0, SCARF.light],
              [0.6, SCARF.base],
              [1, SCARF.deep],
            ],
          ),
          ` stroke="${INK}" stroke-width="1.9"`,
        ) +
          path(
            STAR,
            k.linear(
              "pinstar",
              [-7, -8, 7, 8],
              [
                [0, GOLD.lit],
                [0.55, GOLD.base],
                [1, GOLD.deep],
              ],
            ),
            ` stroke="${INK}" stroke-width="1.6"`,
          ) +
          lit(dot(-1, -1, 2, 2, "#ffffff"), GOLD.lit, "twinkle"),
        `rotate(${turn})`,
      ),
    `translate(${x} ${y})`,
  );
};
