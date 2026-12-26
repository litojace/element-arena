import {
  armIn,
  type ArmRest,
  type RestingArm,
} from "../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../champion-redesign/plush/joints";
import { raisedArm, sleeved, type SleeveCut } from "../sleeve";
import type {
  Piece,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../types";

interface VestedArms {
  poses: ArmRest;
  sleeve: SleeveCut;
  /**
   * The sacred thing, in the paw it casts less with (skins/free-paw.ts): the
   * viewer's left from the front, the far one in profile.
   */
  thing: Piece;
}
/** Both arms in the vestment's sleeves, at rest and raised. */
export const vestedArms = (
  { dir, arms }: TailorView,
  { poses, sleeve, thing }: VestedArms,
): TailoredLayers => {
  const isRaised = arms === "raised";
  const inSleeve = (
    name: string,
    arm: Pick<RestingArm, "spine" | "wrist">,
    sewn: "under" | "across" = "under",
  ) => sleeved(name, arm, sleeve, sewn);
  const holding = (layer: TailoredLayer) => ({ ...layer, under: thing });
  if (dir === "left")
    return {
      armR: inSleeve(
        "near",
        isRaised ? raisedArm([105, 126], 38) : armIn(poses, dir),
        "across",
      ),
      ...(!isRaised &&
        poses.far && { armL: holding(inSleeve("far", poses.far)) }),
    };
  const up = (way: 1 | -1) =>
    raisedArm(
      [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
      0,
      way,
      4,
    );
  const right = inSleeve("r", isRaised ? up(1) : armIn(poses, dir)),
    left = inSleeve("l", isRaised ? up(-1) : armIn(poses, dir, true));
  // From behind, the paw that holds is on the other side of the picture.
  return dir === "up"
    ? { armR: holding(right), armL: left }
    : { armR: right, armL: holding(left) };
};
