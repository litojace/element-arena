import { line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";

/** A thick fleece edge along some places: soft tufts, no spikes. */
export const fleece = (
  at: readonly Pt[],
  cloth: Fabric,
  ink: string,
  r = 6.4,
) => {
  const tufts = at
    .map(
      ([x, y]) =>
        `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
    )
    .join("");
  const curls = at
    .map(
      ([x, y]) =>
        `M${(x - r * 0.4).toFixed(1)} ${(y + r * 0.3).toFixed(1)}q${(r * 0.4).toFixed(1)} ${(r * 0.5).toFixed(1)} ${(r * 0.9).toFixed(1)} ${(-r * 0.1).toFixed(1)}`,
    )
    .join("");
  return (
    path(tufts, ink, ` stroke="${ink}" stroke-width="3.6"`) +
    path(tufts, cloth.base, ' stroke="none"') +
    line(curls, cloth.deep, 1.4, 0.8)
  );
};
