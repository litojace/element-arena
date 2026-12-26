import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** A cloth band round the brow. */
export interface BrowBand extends TiltedRing {
  cloth: Fabric;
  /** Woven round it: how far down, its color, its width. */
  stripes?: readonly (readonly [at: number, color: string, wide: number])[];
}
/** Drawn in to the head, so no corner of it stands out past the skull. */
const CLOSE: Record<RedesignView, number> = {
  down: 0.985,
  up: 0.985,
  left: 0.95,
};
export const browBand = (
  k: Kit,
  dir: RedesignView,
  { cloth, stripes = [], ...ring }: BrowBand,
) => {
  const edges = ringEdges(ring, dir),
    close = CLOSE[dir],
    at = (t: number) =>
      edges(t).map(([x, y]): Pt => [100 + (x - 100) * close, y]);
  return `<g data-hat="worn">${k.form(
    `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "band", cloth, [60, 62, 140, 72]),
    line(smooth(at(0.94), false), cloth.deep, 2, 0.7) +
      line(smooth(at(0.14), false), cloth.light, 1.4, 0.8) +
      stripes
        .map(([t, color, wide]) => line(smooth(at(t), false), color, wide))
        .join(""),
  )}</g>`;
};
