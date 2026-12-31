import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The rim a helmet locks on, round the neck: what says "diver" from afar. */
const RING: Record<
  RedesignView,
  { band: string; lip: string; shine: string; bolts: string }
> = {
  down: {
    band: "M70 107Q100 119 130 107L132 118Q100 132.4 68 118Z",
    lip: "M69.6 111.4Q100 124 130.4 111.4",
    shine: "M73 111.4Q84 116 96 117.2",
    bolts: "78 119.4 90 123 110 123 122 119.4",
  },
  left: {
    band: "M72 108Q98 120 126 107L127.6 117.4Q100 132 70.6 119Z",
    lip: "M71.8 112.4Q99 124.6 126.6 111.4",
    shine: "M75 112Q84 116.4 94 117.4",
    bolts: "79 120.4 91 123.6 106 123.6 118 120",
  },
  up: {
    band: "M70 107Q100 118 130 107L132 117.4Q100 130 68 117.4Z",
    lip: "M69.6 111.4Q100 122.8 130.4 111.4",
    shine: "M73 111Q84 115.4 96 116.4",
    bolts: "78 118.6 90 121.6 110 121.6 122 118.6",
  },
};
export const neckRing = (
  k: Kit,
  dir: RedesignView,
  metal: Fabric,
  ink: string,
) => {
  const { band, lip, shine, bolts } = RING[dir];
  const at = bolts.split(" ").map(Number);
  return (
    k.form(
      band,
      clothFill(k, "ring", metal, [70, 110, 130, 122]),
      line(lip, metal.deep, 1.5, 0.8) + line(shine, "#ffffff", 1.7, 0.85),
    ) +
    [0, 2, 4, 6]
      .map(
        (i) =>
          dot(at[i], at[i + 1], 2.5, 2.5, ink) +
          dot(at[i], at[i + 1], 1.6, 1.6, metal.light),
      )
      .join("")
  );
};
