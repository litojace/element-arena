import { line, path, type Pt } from "../../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** A plain silk tassel on its cord: a bound neck, then the threads. */
export interface Tassel {
  /** Where the cord is tied, and where the tassel's neck hangs. */
  from: Pt;
  to: Pt;
  ink: string;
  silk: Fabric;
  /** The thread that binds the neck. */
  bound?: string;
  long?: number;
}
const n = (v: number) => +v.toFixed(1);
export const silkTassel = (
  k: Kit,
  name: string,
  { from, to: [x, y], ink, silk, bound = "#ffd65b", long = 10 }: Tassel,
) => {
  const cord = `M${from.join(" ")}Q${n((from[0] + x) / 2 - 1)} ${n((from[1] + y) / 2 + 1)} ${x} ${y}`,
    foot = y + long;
  return (
    line(cord, ink, 4.2) +
    line(cord, silk.base, 2.2) +
    k.form(
      `M${x - 2.6} ${y}Q${x - 4.8} ${n(y + long * 0.6)} ${x - 4.4} ${n(foot)}Q${x} ${n(foot + 2)} ${x + 4.4} ${n(foot)}Q${x + 4.8} ${n(y + long * 0.6)} ${x + 2.6} ${y}Z`,
      clothFill(k, name, silk, [x - 4.4, y, x + 4.4, y]),
      line(
        `M${x - 1.6} ${y + 3}L${x - 2.2} ${n(foot)}M${x + 1.4} ${y + 3}L${x + 2} ${n(foot)}`,
        silk.deep,
        0.9,
        0.8,
      ),
      { extra: ' stroke-width="1.7"' },
    ) +
    path(
      `M${x - 3.2} ${y - 1}Q${x} ${y - 2.6} ${x + 3.2} ${y - 1}V${n(y + 2.2)}Q${x} ${n(y + 3.6)} ${x - 3.2} ${n(y + 2.2)}Z`,
      bound,
      ` stroke="${ink}" stroke-width="1.5"`,
    )
  );
};
