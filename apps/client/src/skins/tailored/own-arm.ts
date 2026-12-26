import type { CharacterId } from "@arena/shared";
import { alongSpine } from "../../champion-redesign/kit";
import { ARM_POSES } from "../../champion-redesign/plush/arm-poses";
import type { ArmRest } from "../../champion-redesign/plush/arm-rest";
import type { Spine } from "../../champion-redesign/plush/materials";
import type { RedesignView } from "../../champion-redesign/registry";
import { PYRANDA_ARMS, SUNBARA_ARMS } from "./folded-arms";

/** Where along an arm's spine the middle of its paw is. */
export const PAW = 3;
/** The arms each champion was born with, hanging: in front, and in profile. */
const RESTING: Partial<Record<CharacterId, Pick<ArmRest, "front" | "side">>> = {
  ...ARM_POSES,
  pyranda: PYRANDA_ARMS,
  sunbara: SUNBARA_ARMS,
};
/** None for a champion whose arms are only sleeves (Duskveil). */
export const ownArm = (
  id: CharacterId,
  dir: RedesignView = "down",
): Spine | undefined => RESTING[id]?.[dir === "left" ? "side" : "front"]?.spine;

/** How long an arm is along its bend, down to `part` of its spine. */
export const armLength = (spine: Spine, part: number) => {
  const spots = alongSpine(spine, 40, [0, part]);
  return spots
    .slice(1)
    .reduce(
      (sum, { x, y }, i) => sum + Math.hypot(x - spots[i].x, y - spots[i].y),
      0,
    );
};
/**
 * An arm that holds something is as long as the champion's own as the same view
 * draws it, from the shoulder to the middle of the paw: this much of it at most
 * (owner, 26 Dec 2026: in profile it looked longer than the free one).
 */
export const MOST_REACH = 1.1;
/** The champion's free arm in this view, down to the middle of its paw. */
export const ownArmLength = (id: CharacterId, dir: RedesignView) => {
  const spine = ownArm(id, dir);
  return spine && armLength(spine, PAW / (spine.length - 1));
};
