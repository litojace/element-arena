import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";

/** What stays of its width: in profile the skull is rounder, most at the nape. */
const keep = (dir: RedesignView, x: number) =>
  dir !== "left" ? 0.965 : x > 100 ? 0.94 : 0.95;
/**
 * A ring's edges (ringEdges) that end just short of the head's outline, where
 * the band turns away with the skull: no corner of it stands out in profile.
 */
export const onSkull = (ring: TiltedRing, dir: RedesignView) => {
  const edges = ringEdges(ring, dir);
  return (t: number) =>
    edges(t).map(([x, y]): Pt => [100 + (x - 100) * keep(dir, x), y]);
};
