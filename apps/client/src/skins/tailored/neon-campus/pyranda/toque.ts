import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { ORANGE, TOQUE } from "./cloth";

const Y = 59,
  BAND = 12;
/** Its puffs round the top, from the viewer's left: out from the middle, up. */
const PUFFS: readonly Pt[] = [
  [-1, 0.02],
  [-1.17, 0.84],
  [-0.76, 1.08],
  [-0.26, 1.18],
  [0.26, 1.18],
  [0.76, 1.08],
  [1.17, 0.84],
  [1, 0.02],
];
/** Where its pleats run, from the band to the puffs. */
const PLEATS = [-0.84, -0.6, -0.36, -0.12, 0.12, 0.36, 0.6, 0.84];
const TALL = 33;
/** A chef's toque: a starched band round the skull, puffed high above it. */
export const toque = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("pyranda", dir, Y),
    m = (a + b) / 2,
    half = (b - a) / 2 + 1,
    top = Y - BAND;
  const at = PUFFS.map(([x, y]): Pt => [m + x * half, top - y * TALL + 3]);
  // Each puff swells between two gathers.
  const swell = at
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = at[i],
        [mx, my] = [(px + x) / 2, (py + y) / 2],
        out = i === 0 || i === at.length - 2 ? 1.02 : 1.2;
      const c: Pt = [
        m + (mx - m) * out,
        top - TALL * 0.4 + (my - top + TALL * 0.4) * out,
      ];
      return `Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  /** A fold up the crown, spreading as the crown does. */
  const fold = (u: number, to: number): Pt[] => [
    [m + u * half * 0.98, top + 3],
    [m + u * half * 1.05, top - TALL * 0.4],
    [m + u * half * 1.12, top - TALL * to],
  ];
  const creases = PLEATS.map((u) =>
    smooth(fold(u, 0.98 - 0.16 * u * u), false),
  ).join("");
  const shaded = PLEATS.map((u) => {
    const to = 0.9 - 0.16 * u * u,
      far = fold(u + 0.09, to).reverse();
    return `${smooth(fold(u, to), false)}L${far.map((p) => p.join(" ")).join("L")}Z`;
  }).join("");
  const on = drape([
    [top, m - half, m + half, 4],
    [Y, m - half, m + half, 5],
  ]);
  return `<g data-hat="worn">${
    k.form(
      `M${at[0].join(" ")}${swell}Q${m} ${top + 9} ${at[0].join(" ")}Z`,
      clothFill(k, "puff", TOQUE, [m - half, top - TALL, m + half, top]),
      flat(shaded, TOQUE.deep, 0.3) + line(creases, TOQUE.deep, 1.5, 0.8),
    ) +
    k.form(
      `${on.band(top, Y)}`,
      clothFill(k, "toqueband", TOQUE, [m - half, top, m + half, Y]),
      line(smooth(on.along(Y - 3.4), false), ORANGE.base, 2.6) +
        line(smooth(on.along(top + 1.6), false), TOQUE.deep, 1.3, 0.6),
    )
  }</g>`;
};
