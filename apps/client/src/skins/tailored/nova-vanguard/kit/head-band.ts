import { smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** A band round the head; what is drawn along it ends where the band does. */
export const headBand = (
  k: Kit,
  dir: RedesignView,
  ring: TiltedRing,
  cloth: Fabric,
  worked: (run: (t: number) => string) => string,
) => {
  const at = ringEdges(ring, dir),
    run = (t: number) => smooth(at(t), false);
  return k.form(
    `${run(0)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "band", cloth, [60, 62, 140, 76]),
    worked(run),
  );
};
