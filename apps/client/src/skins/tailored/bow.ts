import { line, path, type Pt } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import { fold } from "./folds";
import type { Kit } from "./types";

/**
 * A plump bow of soft cloth, its middle at (0, 0): two loops that show their
 * inside, two short ends and the turn that ties them.
 */
export interface Bow {
  cloth: Fabric;
  /** The line sewn along its edges. */
  edge: string;
  at: Pt;
  size: number;
  /** How wide each loop looks from here, the left one first: 1 is face on. */
  loops?: readonly [number, number];
  turn?: number;
  /** Left out where something else ties it. */
  knot?: boolean;
}
const LOOP =
    "M0 -2.6Q7 -10.4 14.6 -9.6Q19.6 -8.6 19.4 -1Q19 6 13.6 7Q6.4 7 0 2.6Z",
  INSIDE = "M12.6 -6.6Q17 -6.4 16.8 -1Q16.4 4.2 12.4 4.4Q14.6 -0.6 12.6 -6.6Z",
  END = "M0.6 1.4Q5.4 7 7.6 14.4L12.6 11.4Q9.4 4.6 3.4 0Z";
const half = (k: Kit, way: 1 | -1, wide: number, { cloth, edge }: Bow) => {
  const side = way > 0 ? "r" : "l";
  // Mirrored by its numbers, so the light stays where it is.
  const turned = (d: string) =>
    d.replace(
      /(-?[\d.]+) (-?[\d.]+)/g,
      (_, x: string, y: string) => `${+(+x * way * wide).toFixed(1)} ${y}`,
    );
  const run = (points: readonly Pt[]) =>
    points.map(([x, y]): Pt => [x * way * wide, y]);
  return (
    k.form(
      turned(END),
      clothFill(k, `${side}end`, cloth, [0, 2, 10 * way, 14]),
      line(turned("M7.6 13L12 10.4"), edge, 1.4),
    ) +
    k.form(
      turned(LOOP),
      clothFill(k, `${side}loop`, cloth, [0, -10, 6 * way, 8]),
      path(turned(INSIDE), cloth.deep, ' stroke="none"') +
        fold(
          k,
          `${side}f`,
          run([
            [1, -1],
            [6, -3.4],
            [11, -4],
          ]),
          3,
          cloth,
          { depth: 0.7, crease: 1 },
        ) +
        fold(
          k,
          `${side}g`,
          run([
            [1, 1],
            [6, 2],
            [10, 3.6],
          ]),
          2.4,
          cloth,
          { depth: 0.6, crease: 0.9 },
        ) +
        line(
          turned("M3 -5.6Q9 -9 14.4 -8Q18 -7 17.8 -1Q17.4 4.8 13.4 5.6"),
          edge,
          1,
        ),
    )
  );
};
export const softBow = (k: Kit, bow: Bow) => {
  const { at, size, turn = 0, loops = [1, 1], cloth, knot = true } = bow;
  return `<g transform="translate(${at.join(" ")}) rotate(${turn}) scale(${size})">${half(k, -1, loops[0], bow)}${half(k, 1, loops[1], bow)}${
    knot
      ? path(
          "M-3.6 -4Q0 -5.6 3.6 -4Q4.8 0 3.6 4.2Q0 5.6 -3.6 4.2Q-4.8 0 -3.6 -4Z",
          clothFill(k, "tie", cloth, [-4, -4, 4, 4]),
          ' stroke-width="1.7"',
        ) + line("M-1 -3.6Q0.6 0 -1 3.8", cloth.deep, 0.9, 0.8)
      : ""
  }</g>`;
};
