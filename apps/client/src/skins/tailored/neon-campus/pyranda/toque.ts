import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, ORANGE, TOQUE } from "./cloth";

const Y = 59,
  BAND = 12;
/** Its puffs round the top, from the viewer's left: out from the middle, up. */
const PUFFS: readonly Pt[] = [
  [-0.98, 0.08],
  [-1.2, 0.74],
  [-0.66, 1.12],
  [0, 1.22],
  [0.66, 1.12],
  [1.2, 0.74],
  [0.98, 0.08],
];
const TALL = 24;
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
        out = 1.24;
      const c: Pt = [
        m + (mx - m) * out,
        top - TALL * 0.4 + (my - top + TALL * 0.4) * out,
      ];
      return `Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  const gathers = at
    .slice(1, -1)
    .map(([x, y]) => {
      const foot = m + (x - m) * 0.72;
      return `M${foot.toFixed(1)} ${top + 2}Q${(m + (x - m) * 0.84).toFixed(1)} ${((top + y) / 2).toFixed(1)} ${(m + (x - m) * 0.94).toFixed(1)} ${(y + 5).toFixed(1)}`;
    })
    .join("");
  const on = drape([
    [top, m - half, m + half, 4],
    [Y, m - half, m + half, 5],
  ]);
  return `<g data-hat="worn">${
    k.form(
      `M${at[0].join(" ")}${swell}Q${m} ${top + 9} ${at[0].join(" ")}Z`,
      clothFill(k, "puff", TOQUE, [m - half, top - TALL, m + half, top]),
      line(gathers, TOQUE.deep, 1.7, 0.75) +
        line(
          `M${m - half * 0.86} ${top - TALL * 0.5}Q${m - half * 0.8} ${top - TALL * 0.86} ${m - half * 0.4} ${top - TALL * 0.94}`,
          "#ffffff",
          3,
        ),
    ) +
    k.form(
      `${on.band(top, Y)}`,
      clothFill(k, "toqueband", TOQUE, [m - half, top, m + half, Y]),
      line(smooth(on.along(Y - 3.4), false), ORANGE.base, 2.6) +
        line(smooth(on.along(top + 1.6), false), TOQUE.deep, 1.3, 0.6),
      { extra: ` stroke="${INK}"` },
    )
  }</g>`;
};
