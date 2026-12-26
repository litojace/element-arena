import type { ArmRest } from "../../../champion-redesign/plush/arm-rest";
import { armsIn, type PlacedArm } from "../arms-in";
import { sleeved, type SleeveCut } from "../sleeve";
import { holding as inPaws } from "../holding";
import type { TailoredLayers, TailorView } from "../types";
import { inMitt, type Held, type Mitt } from "./held";

interface VestedArms {
  poses: ArmRest;
  sleeve: SleeveCut;
  /** What it carries, in the paw that holds (arms-in.ts). */
  thing: Held;
  mitt: Mitt;
}
/** Both arms in the vestment's sleeves, at rest and raised. */
export const vestedArms = (
  view: TailorView,
  { poses, sleeve, thing, mitt }: VestedArms,
): TailoredLayers => {
  const { free, holding } = armsIn(view, poses);
  const inSleeve = ({ name, arm, sewn }: PlacedArm) =>
    sleeved(name, arm, sleeve, sewn);
  if (!holding) return { [free.part]: inSleeve(free) };
  return inPaws(
    { [free.part]: inSleeve(free), [holding.part]: inSleeve(holding) },
    { [holding.part]: inMitt(view, holding, mitt, thing) },
  );
};
