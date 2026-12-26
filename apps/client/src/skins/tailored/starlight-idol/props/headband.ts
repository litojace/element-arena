import { line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** A band round the head: a tiara's metal, a jeweled ribbon, a bandana. */
export const headband = (
  k: Kit,
  dir: RedesignView,
  ring: TiltedRing,
  cloth: Fabric,
  worn?: (run: (t: number) => string) => string,
) => {
  const at = ringEdges(ring, dir),
    run = (t: number) => smooth(at(t), false);
  return (
    path(
      `${run(0)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "headband", cloth, [60, 60, 140, 72]),
    ) +
    line(run(0.2), cloth.light, 1.3) +
    (worn?.(run) ?? "")
  );
};
