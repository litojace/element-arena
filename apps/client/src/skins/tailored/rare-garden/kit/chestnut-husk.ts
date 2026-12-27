import type { CharacterId } from "@arena/shared";
import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** Half a chestnut's husk for a cap: soft short spines, a velvet lining. */
export interface ChestnutHusk {
  head: CharacterId;
  husk: Fabric;
  lining: Fabric;
  ink: string;
  brow: number;
  nape: number;
  top: number;
}
/** Spines round its outline, and how far they stand out. */
const SPINES = 15,
  LONG = 6.4;
/** Rows of spines on the near side: how far up the dome, and how many. */
const ROWS = [
  [0.2, 7],
  [0.45, 6],
  [0.7, 4],
] as const;
export const chestnutHusk = (
  k: Kit,
  dir: RedesignView,
  { head, husk, lining, ink, brow, nape, top }: ChestnutHusk,
) => {
  const foot = ringEdges({ head, brow, nape, tall: 0, thick: 1.6 }, dir)(1),
    last = foot.length - 1,
    [ax, ay] = foot[0],
    [bx, by] = foot[last],
    m = (ax + bx) / 2,
    half = (bx - ax) / 2;
  const base = (x: number) => ay + ((by - ay) * (x - ax)) / (bx - ax);
  /** On its outline, `t` from its left end to its right, `out` past it. */
  const rim = (t: number, out: number): Pt => {
    const a = Math.PI * t,
      x = m - Math.cos(a) * half,
      foot0 = base(x);
    return [
      x - Math.cos(a) * out,
      foot0 - (foot0 - top) * Math.sin(a) ** 0.88 - Math.sin(a) * out,
    ];
  };
  const at = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const outline = Array.from({ length: SPINES }, (_, i) => {
    const mid = (i + 0.5) / SPINES;
    return `Q${at(rim(mid - 0.14 / SPINES, LONG * 0.35))} ${at(rim(mid, LONG))}Q${at(rim(mid + 0.14 / SPINES, LONG * 0.35))} ${at(rim((i + 1) / SPINES, 0))}`;
  }).join("");
  const spines = ROWS.flatMap(([up, count]) =>
    Array.from({ length: count }, (_, i) => {
      const across = ((2 * i + 1) / count - 1) * 0.92,
        x = m + across * half * Math.sqrt(1 - up * up),
        y = base(x) + 5 * (1 - across * across) - (base(x) - top) * up - 3;
      return `M${at([x - 2.6, y])}Q${at([x - 0.4, y - 2])} ${at([x + across * 4, y - 7])}Q${at([x + 0.8, y - 2])} ${at([x + 2.6, y])}`;
    }),
  ).join("");
  return `<g data-hat="worn">${
    k.form(
      `M${at(rim(0, 0))}${outline}${smooth([...foot].reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "husk", husk, [ax, top, bx, brow + 6]),
      path(
        spines,
        husk.light,
        ` stroke="${husk.deep}" stroke-width="1.5" stroke-linejoin="round"`,
      ),
    ) +
    // Where it split open, its pale lining turned out.
    line(smooth(foot, false), ink, 6.6) +
    line(smooth(foot, false), lining.base, 4) +
    line(
      smooth(
        foot.map(([x, y]): Pt => [x, y - 0.9]),
        false,
      ),
      lining.light,
      1.2,
      0.9,
    )
  }</g>`;
};
