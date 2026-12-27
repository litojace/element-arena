import { dot, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { stitches } from "../../folds";
import { closeCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";

interface Leathers {
  cloth: Fabric;
  hem: Fabric;
  ink: string;
}
const TOP = 48,
  RIVET = "#ffd27a";

/**
 * A close leather cap over the whole skull, sewn in panels, with one hemmed
 * opening on its crown for the flame to come out of.
 */
export const flameCap = (
  k: Kit,
  dir: RedesignView,
  { cloth, hem, ink }: Leathers,
) =>
  closeCap(k, dir, {
    head: "cindrake",
    cloth,
    brow: 68,
    nape: 82,
    top: TOP,
    past: 2,
    full: 0.5,
    worn: (_, { edge, middle, half, rib }) => {
      const above = (by: number) =>
        smooth(
          edge.map(([x, y]) => [x, y - by] as const),
          false,
        );
      const vent = half * 0.46;
      return (
        [-0.62, 0, 0.62]
          .map((u) => line(smooth(rib(u), false), cloth.deep, 1.6))
          .join("") +
        line(above(1.6), hem.base, 3.6) +
        stitches(above(5), cloth.light, 1) +
        (dir === "up"
          ? ""
          : [0.17, 0.87]
              .map((at) => edge[Math.round(at * (edge.length - 1))]!)
              .map(
                ([x, y]) =>
                  dot(x, y - 8.6, 2.3, 2.3, ink) +
                  dot(x, y - 8.6, 1.4, 1.4, RIVET),
              )
              .join("")) +
        dot(middle, TOP + 2.4, vent + 3, 5.6, ink) +
        dot(middle, TOP + 2, vent + 1.6, 4.4, hem.base) +
        dot(middle, TOP + 1.2, vent - 1, 2.9, "#ff8a2a")
      );
    },
  });
