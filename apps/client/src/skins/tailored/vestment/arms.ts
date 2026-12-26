import type { ArmRest } from "../../../champion-redesign/plush/arm-rest";
import { armsIn, type PlacedArm } from "../arms-in";
import { sleeved, type SleeveCut } from "../sleeve";
import type { Piece, TailoredLayers, TailorView } from "../types";

interface VestedArms {
  poses: ArmRest;
  sleeve: SleeveCut;
  /** The sacred thing, in the paw that holds (arms-in.ts). */
  thing: Piece;
}
/** Both arms in the vestment's sleeves, at rest and raised. */
export const vestedArms = (
  view: TailorView,
  { poses, sleeve, thing }: VestedArms,
): TailoredLayers => {
  const { free, holding } = armsIn(view, poses);
  const inSleeve = ({ name, arm, sewn }: PlacedArm) =>
    sleeved(name, arm, sleeve, sewn);
  return {
    [free.part]: inSleeve(free),
    ...(holding && {
      [holding.part]: { ...inSleeve(holding), under: thing },
    }),
  };
};
