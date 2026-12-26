import { dot, line, oval, type Pt } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../metal";

/** A light chariot's wheel: six spokes, a gilt rim, a stone on the hub. */
export const chariotWheel = (
  k: Kit,
  {
    at: [x, y],
    r,
    ink,
    stone,
    turn = 12,
  }: { at: Pt; r: number; ink: string; stone: string; turn?: number },
) => {
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const a = ((turn + i * 60) * Math.PI) / 180;
    return `M${x} ${y}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
  }).join("");
  const ring = (radius: number, color: string, wide: number, more = "") =>
    oval(
      x,
      y,
      radius,
      radius,
      "none",
      ` stroke="${color}" stroke-width="${wide}"${more}`,
    );
  return (
    line(spokes, ink, 4.6) +
    line(spokes, GOLD.deep, 2.6) +
    line(spokes, GOLD.lit, 1, 0.9) +
    ring(r, ink, 7.4) +
    ring(
      r,
      k.linear(
        "rim",
        [x - r, y - r, x + r, y + r],
        [
          [0, GOLD.lit],
          [0.4, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      4.6,
    ) +
    ring(r - 1.4, GOLD.deep, 0.9, ' opacity=".7"') +
    // The rawhide that binds the rim, between the spokes.
    ring(
      r,
      stone,
      4.6,
      ` stroke-dasharray="2.6 ${((Math.PI * r) / 3 - 2.6).toFixed(2)}" transform="rotate(${turn + 27} ${x} ${y})"`,
    ) +
    dot(x, y, 5.6, 5.6, ink) +
    dot(x, y, 4.3, 4.3, GOLD.base) +
    lit(
      dot(x, y, 2.8, 2.8, stone) + dot(x - 0.9, y - 1, 0.9, 0.9, "#ffffff"),
      stone,
      "pulse",
    )
  );
};
