import { flat, line, smooth, type Pt } from "../../../champion-redesign/kit";
import { drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading } from "../folds";
import type { Kit, TailorView } from "../types";

/**
 * The khăn rằn of the Mekong delta: a cotton scarf in fine checks, folded
 * round the neck and knotted in front, its two fringed ends left hanging.
 */
export interface CheckedScarf {
  cloth: Fabric;
  /** The color of its checks. */
  check: string;
}
const FOLDED = {
  front:
    "M72 114.6Q100 124 128 114.6Q131.6 120 128.4 125.6Q101 137.4 71.6 125.6Q68.4 120 72 114.6Z",
  side: "M75 114.6Q99 124 124 114.6Q127.6 120 124.6 125.4Q100 136.4 74.4 125.6Q71.4 120 75 114.6Z",
};
const knotAt = (dir: TailorView["dir"]) => (dir === "left" ? 85 : 83);

export function checkedScarf({ cloth, check }: CheckedScarf) {
  /** Checks that follow the roll of the cloth. */
  const checks = (
    rows: readonly (readonly Pt[])[],
    columns: readonly (readonly Pt[])[],
  ) =>
    [...rows, ...columns]
      .map((points) => line(smooth(points, false), check, 2.3, 0.62))
      .join("");
  const scarfTail = (
    k: Kit,
    name: string,
    d: string,
    points: readonly [Pt, Pt, Pt],
    width: number,
  ) => {
    const [a, b, c] = points;
    const lines = [-0.5, 0, 0.5].map((off) =>
      points.map(([x, y]): Pt => [x + off * width, y]),
    );
    const rungs = [0.2, 0.42, 0.64, 0.86].map((t): Pt[] => {
      const x =
          t < 0.5
            ? a[0] + (b[0] - a[0]) * t * 2
            : b[0] + (c[0] - b[0]) * (t - 0.5) * 2,
        y = a[1] + (c[1] - a[1]) * t;
      return [
        [x - width, y - 1],
        [x, y + 0.6],
        [x + width, y - 1],
      ];
    });
    const [ex, ey] = c;
    return (
      line(
        [-0.75, -0.38, 0, 0.38, 0.75]
          .map(
            (off) =>
              `M${(ex + off * width).toFixed(1)} ${ey - 1}l${off * 1.4} 5`,
          )
          .join(""),
        "#fff3dc",
        1.7,
      ) +
      k.form(
        d,
        clothFill(k, name, cloth, [a[0] - width, a[1], a[0] + width, a[1] + 4]),
        checks(rungs, lines) +
          fading(
            k,
            `${name}s`,
            [
              [a[0] - width, a[1] + 1],
              [a[0], a[1] + 3],
              [a[0] + width, a[1] + 1],
            ],
            -7,
            cloth.deep,
            0.8,
            true,
          ),
      )
    );
  };
  /**
   * The two ends that hang from the knot, in front and in profile. In profile
   * they lie on the shirt, behind the near arm.
   */
  const scarfEnds = (k: Kit, dir: TailorView["dir"]) => {
    const x = knotAt(dir);
    return (
      scarfTail(
        k,
        "t1",
        `M${x - 4} 127Q${x - 7.6} 138 ${x - 9} 148.4Q${x - 4} 151 ${x + 1.6} 149.4Q${x + 3.4} 138 ${x + 3} 128Z`,
        [
          [x - 0.5, 127],
          [x - 2.4, 138],
          [x - 3.6, 149],
        ],
        5,
      ) +
      scarfTail(
        k,
        "t2",
        `M${x - 1} 127Q${x + 4} 135 ${x + 5} 143.6Q${x + 10} 145 ${x + 14.4} 142.4Q${x + 12.6} 133 ${x + 7} 126Z`,
        [
          [x + 3, 127],
          [x + 7.6, 135],
          [x + 9.8, 143],
        ],
        4.6,
      )
    );
  };
  /** The fold round the neck, and its knot. */
  const scarf = (k: Kit, dir: TailorView["dir"]) => {
    const d = dir === "left" ? FOLDED.side : FOLDED.front;
    const on = drape(
      dir === "left"
        ? [
            [112, 74.4, 124.6, 9.4],
            [128, 74, 125, 10.6],
          ]
        : [
            [112, 71.4, 128.6, 9.4],
            [128, 71, 129, 11.4],
          ],
    );
    const roll = k.form(
      d,
      clothFill(k, "roll", cloth, [96, 114, 100, 138]),
      checks(
        [115.4, 119.6, 123.8].map((v) => on.along(v - 0.6)),
        [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((u) =>
          on.down(u, 110, 130),
        ),
      ) +
        fading(k, "under", on.along(125.6), 8, cloth.deep, 0.85, true) +
        fading(k, "chin", on.along(112.6), -7, cloth.deep, 0.7, true) +
        flat(
          smooth([
            [79, 121],
            [93, 128],
            [108, 128.4],
            [109, 129.4],
            [93, 129.4],
          ]),
          cloth.deep,
          0.6,
        ),
    );
    // From behind there is no knot: it is tied in front.
    if (dir === "up") return roll;
    const x = knotAt(dir);
    return (
      roll +
      k.form(
        `M${x - 6} 124.6Q${x} 121 ${x + 6.6} 124.4Q${x + 8.6} 130 ${x + 5.4} 134Q${x} 136.4 ${x - 5} 133.8Q${x - 8} 130 ${x - 6} 124.6Z`,
        clothFill(k, "knot", cloth, [x - 6, 124, x + 6, 135]),
        checks(
          [
            [
              [x - 8, 129],
              [x, 131],
              [x + 8, 128.4],
            ],
          ],
          [
            [
              [x - 2, 122],
              [x - 2.6, 135],
            ],
            [
              [x + 3, 122],
              [x + 3, 135],
            ],
          ],
        ),
      )
    );
  };

  return { scarf, scarfEnds };
}
