import type { CharacterId } from "@arena/shared";
import {
  dot,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fold } from "../../folds";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** A paliacate: the printed cotton kerchief, white figures on one color. */
const FIGURE =
  "M0 3.4Q-3.4 2.6 -3 -.6Q-2.4 -3.4 .6 -4.4Q2.8 -5 3.4 -3Q1.8 -3.6 1.6 -1.8Q3.6 .8 0 3.4Z";
const figure = (color: string) =>
  line(FIGURE, color, 1) + dot(-0.4, 0.4, 0.9, 0.9, color);

/** Tied over the crown, its corner and two ends behind. */
export interface HeadKerchief {
  head: CharacterId;
  cloth: Fabric;
  print: string;
  /** Where its edge meets the head's sides. */
  y: number;
}
const ends = (k: Kit, cloth: Fabric, print: string, x: number, y: number) =>
  k.form(
    `M${x} ${y}Q${x - 9} ${y + 6} ${x - 14} ${y + 17}Q${x - 7} ${y + 18} ${x - 3} ${y + 15}Q${x} ${y + 8} ${x + 1} ${y + 3}Z`,
    clothFill(k, "enda", cloth, [x - 12, y, x, y + 16]),
    dot(x - 7, y + 12, 1, 1, print),
  ) +
  k.form(
    `M${x} ${y}Q${x + 9} ${y + 6} ${x + 12} ${y + 19}Q${x + 6} ${y + 20} ${x + 2} ${y + 16}Q${x} ${y + 8} ${x - 1} ${y + 3}Z`,
    clothFill(k, "endb", cloth, [x, y, x + 12, y + 16]),
    dot(x + 6, y + 13, 1, 1, print),
  ) +
  k.form(
    `M${x - 5} ${y - 1}Q${x} ${y - 5} ${x + 5} ${y - 1}Q${x + 6} ${y + 4} ${x + 3} ${y + 6}Q${x} ${y + 7} ${x - 3} ${y + 6}Q${x - 6} ${y + 4} ${x - 5} ${y - 1}Z`,
    clothFill(k, "endk", cloth, [x - 5, y - 4, x + 5, y + 6]),
    "",
  );
export const headKerchief = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, print, y }: HeadKerchief,
) => {
  const rows = [50.6, 53, 57, 62, y - 1.6];
  // Past the head by its own thickness, and over the top of the skull.
  const span = (v: number) => {
    const [a, b] = sides(head, dir, Math.max(54.6, v + 1.4));
    return v < 52 ? [a + 9, b - 9] : [a - 1, b + 1];
  };
  const left = rows.map((v): Pt => [span(v)[0], v]),
    right = rows.map((v): Pt => [span(v)[1], v]);
  const on = drape([
    [50.6, left[0][0], right[0][0], 1],
    [57, left[2][0], right[2][0], 2.4],
    [y, left[4][0], right[4][0], 5],
  ]);
  const shape = `${smooth([...left].reverse(), false)}${smooth(right, false).replace("M", "L")}${smooth(on.along(y).reverse(), false).replace("M", "L")}Z`;
  const middle = (left[4][0] + right[4][0]) / 2;
  const prints = (
    [
      [-0.62, 60],
      [-0.2, 59.4],
      [0.22, 59.4],
      [0.62, 60],
      [0, 53.4],
    ] as const
  )
    .map(([u, v], i) =>
      sewn(group(figure(print), `rotate(${i * 50})`), on.spot(u, v), 0.9),
    )
    .join("");
  const knotAt: Pt = dir === "up" ? [middle, y + 3] : [right[4][0] - 1, y - 1];
  return (
    (dir === "left" ? ends(k, cloth, print, ...knotAt) : "") +
    line(on.level(y + 1.4, -0.8, 0.8), "#1c0a20", 4, 0.28) +
    k.form(
      shape,
      clothFill(k, "kerchief", cloth, [left[4][0], 52, right[4][0], y]),
      prints +
        [-0.8, 0.82]
          .map((u, i) =>
            fold(k, `k${i}`, on.down(u, 53, y), 5, cloth, { depth: 0.5 }),
          )
          .join("") +
        line(on.level(y - 1), cloth.deep, 7.4, 0.5) +
        line(on.level(y - 0.8), cloth.base, 5.6) +
        line(on.level(y - 2), cloth.light, 1, 0.8) +
        `<path d="${on.level(y - 0.4)}" fill="none" stroke="${print}" stroke-width="1.4" stroke-dasharray=".1 3.6" stroke-linecap="round"/>`,
    ) +
    (dir === "up"
      ? k.form(
          `M${middle - 17} ${y + 2}Q${middle} ${y + 8} ${middle + 17} ${y + 2}Q${middle + 8} ${y + 14} ${middle} ${y + 19}Q${middle - 8} ${y + 14} ${middle - 17} ${y + 2}Z`,
          clothFill(k, "corner", cloth, [middle - 14, y, middle + 14, y + 14]),
          dot(middle - 5, y + 9, 1, 1, print) +
            dot(middle + 5, y + 9, 1, 1, print) +
            dot(middle, y + 14, 1, 1, print),
        ) + ends(k, cloth, print, ...knotAt)
      : "")
  );
};

/** Rolled round the neck and knotted in front, its corner down the back. */
export const neckKerchief = (
  k: Kit,
  dir: RedesignView,
  cloth: Fabric,
  print = "#ffffff",
) => {
  const dots = (places: readonly Pt[]) =>
    places.map(([x, y]) => dot(x, y, 0.9, 0.9, print, 0.95)).join("");
  const roll = (d: string, spots: readonly Pt[]) =>
    k.form(
      d,
      clothFill(k, "roll", cloth, [74, 112, 128, 126]),
      dots(spots) + flat("M60 100H140V113H60Z", cloth.deep, 0.45),
    );
  if (dir === "up")
    return (
      roll("M70 111Q100 121 130 111L131 119Q100 130 69 119Z", [
        [80, 119],
        [90, 122],
        [100, 123],
        [110, 122],
        [120, 119],
      ]) +
      k.form(
        "M84 121Q100 126 116 121Q110 134 100 139Q90 134 84 121Z",
        clothFill(k, "point", cloth, [86, 122, 114, 134]),
        dots([
          [94, 127],
          [106, 127],
          [100, 132],
        ]),
      )
    );
  const x = dir === "left" ? 82 : 100;
  const end = (way: 1 | -1) =>
    k.form(
      `M${x + way} 124Q${x + way * 9} 130 ${x + way * 10} 137Q${x + way * 5} 138 ${x} 131Z`,
      clothFill(
        k,
        way < 0 ? "endl" : "endr",
        cloth,
        way < 0 ? [x - 9, 126, x, 136] : [x, 126, x + 10, 136],
      ),
      dots([[x + way * 6, 133]]),
    );
  return (
    end(-1) +
    end(1) +
    roll(
      dir === "left"
        ? "M74 110Q100 122 126 110L127 117Q100 130 73 118Z"
        : "M70 110Q100 121 130 110L131 118Q100 130 69 118Z",
      [
        [80, 117.6],
        [90, 121],
        [110, 121],
        [120, 117.6],
      ],
    ) +
    k.form(
      `M${x - 4.4} 119Q${x} 116.6 ${x + 4.4} 119Q${x + 5} 125 ${x + 3} 127.6Q${x} 129 ${x - 3} 127.6Q${x - 5} 125 ${x - 4.4} 119Z`,
      clothFill(k, "knot", cloth, [x - 4, 118, x + 5, 127]),
      "",
    )
  );
};
