import { dot, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A folding fan held open: silk pleated on bamboo sticks that meet at a rivet.
 * It opens from `from` to `to`, in degrees round the rivet (0 to the viewer's
 * right, -90 up).
 */
export interface FoldingFan {
  rivet: Pt;
  reach: number;
  from: number;
  to: number;
  silk: Fabric;
  /** The line along its edge, and its sticks. */
  edge: string;
  stick: string;
  ink: string;
}
const PLEATS = 12;
export const foldingFan = (
  k: Kit,
  { rivet: [x, y], reach, from, to, silk, edge, stick, ink }: FoldingFan,
) => {
  const at = (t: number, r: number) => {
    const a = ((from + (to - from) * t) * Math.PI) / 180;
    return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
  };
  const inner = reach * 0.42,
    steps = Array.from({ length: PLEATS + 1 }, (_, i) => i / PLEATS);
  // Folded silk: its edge runs in and out with the pleats.
  const rim = (r: number, dip: number) =>
    steps.map((t, i) => at(t, r - (i % 2 ? dip : 0)));
  const leaf = `M${rim(reach, 1.3).join("L")}L${rim(inner, 0.4).reverse().join("L")}Z`;
  const shaded = steps
    .slice(0, -1)
    .filter((_, i) => i % 2)
    .map(
      (t) =>
        `M${at(t, reach)}L${at(t + 1 / PLEATS, reach)}L${at(t + 1 / PLEATS, inner)}L${at(t, inner)}Z`,
    )
    .join("");
  const sticks = steps
    .filter((_, i) => i % 2 === 0)
    .map((t) => `M${x} ${y}L${at(t, inner + 1)}`)
    .join("");
  const guards = `M${x} ${y}L${at(0, reach - 0.6)}M${x} ${y}L${at(1, reach - 0.6)}`;
  return (
    line(sticks, ink, 3) +
    line(sticks, stick, 1.5) +
    k.form(
      leaf,
      k.radial(
        "fan",
        [x, y, reach],
        [
          [0.4, silk.deep],
          [0.62, silk.base],
          [1, silk.light],
        ],
      ),
      path(shaded, silk.deep, ' stroke="none" opacity=".45"') +
        line(`M${rim(reach - 2.2, 1.3).join("L")}`, edge, 1.5),
    ) +
    line(guards, ink, 4.2) +
    line(guards, stick, 2.2) +
    dot(x, y, 2.8, 2.8, ink) +
    dot(x, y, 1.6, 1.6, edge)
  );
};
