import { flat, line, path, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import { twistedCord } from "../edging";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold } from "../folds";
import type { Kit } from "../types";

/**
 * The obi: a stiff wide sash wound round a kimono. A formal one has a soft scarf
 * (obiage) tucked along its upper edge and a cord (obijime) tied round its
 * middle; a yukata's half-width one has neither.
 */
export interface Obi {
  cloth: Fabric;
  scarf?: Fabric;
  cord?: readonly [one: string, other: string, ink: string];
  ink: string;
  /** Its upper and its lower edge. */
  from: number;
  to: number;
  /** Woven in it, under its shade. */
  woven?: (on: Drape) => string;
}
export const obi = (k: Kit, on: Drape, dir: RedesignView, made: Obi) => {
  const { cloth, scarf, cord, ink, from, to, woven } = made,
    middle = (from + to) / 2,
    [left] = on.along(middle, -1, 1, 2),
    right = on.spot(1, middle).x;
  const band = k.form(
    on.band(from, to),
    clothFill(k, "obi", cloth, [left[0], from, right, to]),
    (woven?.(on) ?? "") +
      fading(
        k,
        "obifar",
        on.down(1, from - 3, to + 3),
        13,
        cloth.deep,
        0.55,
        true,
      ),
  );
  const knot = on.spot(dir === "left" ? -0.62 : 0, middle),
    n = (v: number) => v.toFixed(1);
  return (
    line(on.level(to + 1.4), ink, 2.6, 0.35) +
    band +
    // The scarf shows as a soft roll above it.
    (scarf
      ? line(on.level(from + 0.2), ink, 5.4) +
        line(on.level(from + 0.2), scarf.base, 3) +
        line(on.level(from - 0.5), scarf.light, 0.9, 0.8)
      : "") +
    (cord ? twistedCord(on.along(middle, -0.95, 0.95, 7), 2.6, cord, 24) : "") +
    (dir === "up" || !cord
      ? ""
      : path(
          `M${n(knot.x - 3.4)} ${n(knot.y - 2.6)}Q${n(knot.x)} ${n(knot.y - 4)} ${n(knot.x + 3.4)} ${n(knot.y - 2.6)}V${n(knot.y + 2.6)}Q${n(knot.x)} ${n(knot.y + 4)} ${n(knot.x - 3.4)} ${n(knot.y + 2.6)}Z`,
          cord[0],
          ' stroke-width="1.5"',
        ) +
        line(
          `M${n(knot.x - 1.4)} ${n(knot.y + 2)}L${n(knot.x + 1.6)} ${n(knot.y - 2)}`,
          cord[1],
          1.1,
        ))
  );
};

/**
 * The bunko bow of a young woman's kimono: two broad wings that droop from a
 * knot high on the back, a second pair showing beneath them.
 */
const WING =
    "M-1 -5Q-14 -12 -27 -8Q-33 -5 -34 4L-36.6 17Q-30 21.6 -22 18.6Q-9 12 -1 5Z",
  UNDER = "M-2 2Q-16 8 -24 14L-27 27Q-20 31 -13 28Q-5 18 1 8Z";
export const bunko = (
  k: Kit,
  {
    cloth,
    lining,
    at,
    wide = 1,
  }: {
    cloth: Fabric;
    /** What shows inside its folds. */
    lining: string;
    at: Pt;
    wide?: number;
  },
) => {
  // Mirrored by its numbers, so the light stays where it is.
  const turned = (d: string, way: 1 | -1) =>
    d.replace(
      /(-?[\d.]+) (-?[\d.]+)/g,
      (_, x: string, y: string) => `${+(+x * way * wide).toFixed(1)} ${y}`,
    );
  const run = (points: readonly Pt[], way: 1 | -1) =>
    points.map(([x, y]): Pt => [x * way * wide, y]);
  const half = (way: 1 | -1) => {
    const name = way > 0 ? "bl" : "br";
    return (
      k.form(
        turned(UNDER, way),
        clothFill(k, `${name}u`, cloth, [-26 * way, 6, 0, 26]),
        flat(turned(UNDER, way), cloth.deep, 0.28) +
          line(turned("M-26.4 24.4Q-20 28.4 -12.6 25.6", way), lining, 1.8),
      ) +
      k.form(
        turned(WING, way),
        clothFill(
          k,
          `${name}w`,
          cloth,
          way > 0 ? [-34, -8, -4, 14] : [4, -8, 34, 14],
        ),
        fold(
          k,
          `${name}f`,
          run(
            [
              [-2, -1],
              [-14, -2],
              [-30, 5],
            ],
            way,
          ),
          5 * way,
          cloth,
          {
            depth: 0.6,
          },
        ) +
          fold(
            k,
            `${name}g`,
            run(
              [
                [-2, 2],
                [-13, 5],
                [-24, 14],
              ],
              way,
            ),
            5 * way,
            cloth,
            {
              depth: 0.5,
              crease: 1,
            },
          ) +
          line(turned("M-35.4 14.4Q-29 18.8 -21.6 16", way), lining, 2),
      )
    );
  };
  return `<g transform="translate(${at.join(" ")})">${half(1)}${half(-1)}${k.form(
    `M${-6 * wide} -7Q0 -9.4 ${6 * wide} -7Q${7.4 * wide} 0 ${6 * wide} 8Q0 10.4 ${-6 * wide} 8Q${-7.4 * wide} 0 ${-6 * wide} -7Z`,
    clothFill(k, "bknot", cloth, [-6, -7, 6, 7]),
    line("M-2 -7Q0 0 -1.6 8M2.6 -7Q3.4 0 2.6 8", cloth.deep, 1, 0.7),
  )}</g>`;
};
