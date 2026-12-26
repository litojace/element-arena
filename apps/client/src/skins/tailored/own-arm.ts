import type { CharacterId } from "@arena/shared";
import { alongSpine } from "../../champion-redesign/kit";
import { ARM_POSES } from "../../champion-redesign/plush/arm-poses";
import type { Spine } from "../../champion-redesign/plush/materials";
import { PYRANDA_ARMS, SUNBARA_ARMS } from "./folded-arms";

/** Where along an arm's spine the middle of its paw is. */
export const PAW = 3;
/** The arm each champion was born with, hanging, from the front. */
const RESTING: Partial<Record<CharacterId, Spine>> = {
  ...Object.fromEntries(
    Object.entries(ARM_POSES).map(([id, { front }]) => [id, front.spine]),
  ),
  pyranda: PYRANDA_ARMS.front.spine,
  sunbara: SUNBARA_ARMS.front.spine,
};
/** None for a champion whose arms are only sleeves (Duskveil). */
export const ownArm = (id: CharacterId): Spine | undefined => RESTING[id];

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
 * An arm that holds something is as long as the champion's own, from the
 * shoulder to the middle of the paw: this much of it at most, in every view
 * (owner, 26 Dec 2026). In profile too it is held against the arm in front.
 */
export const MOST_REACH = 1.1;
/** The champion's own arm, down to the middle of its paw. */
export const ownArmLength = (id: CharacterId) => {
  const spine = ownArm(id);
  return spine && armLength(spine, PAW / (spine.length - 1));
};
