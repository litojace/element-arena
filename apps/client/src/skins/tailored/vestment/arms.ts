import type { ArmRest } from "../../../champion-redesign/plush/arm-rest";
import { armsIn, type PlacedArm } from "../arms-in";
import { endingAt } from "../pair-of-sleeves";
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
  /** How much of its sleeve the arm that holds still fills, if it is a long one. */
  drawnUp?: number;
}
/** How much of its sleeve the arm that holds something still fills. */
const DRAWN_UP = 0.89;
/** Both arms in the vestment's sleeves, at rest and raised. */
export const vestedArms = (
  view: TailorView,
  { poses, sleeve, thing, mitt, drawnUp = DRAWN_UP }: VestedArms,
): TailoredLayers => {
  const { free, holding: bearer } = armsIn(view, poses);
  // It is bent to hold: as much of its sleeve goes up as the paw does.
  const holding =
    bearer && view.armsDir !== "left"
      ? { ...bearer, arm: endingAt(bearer.arm, bearer.arm.wrist * drawnUp) }
      : bearer;
  const inSleeve = ({ name, arm, sewn }: PlacedArm) =>
    sleeved(name, arm, sleeve, sewn);
  const alone = free && { [free.part]: inSleeve(free) };
  if (!holding) return { ...alone };
  return inPaws(
    { ...alone, [holding.part]: inSleeve(holding) },
    { [holding.part]: inMitt(view, holding, mitt, thing) },
  );
};
