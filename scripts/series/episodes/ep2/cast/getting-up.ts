/** Off its seat and onto its feet on one spot, its face to us: its paws push
 *  the floor away, its soles come under it, and it is up. */
import { seated } from "../../../engine/acting";
import type { Armed } from "../../../engine/resting";
import {
  ANKLE_FLAT,
  HIPS,
  legsBetween,
  sittingLegsToUs,
  type LegPose,
} from "../../../engine/legs";
import { both } from "../../../engine/arm-poses";
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";

/** On the floor beside a sitter's legs; and before them, as it leans on them. */
export const PAWS_BESIDE = both({ upper: 40, fore: 24 }),
  PAWS_PUSH = both({ upper: 24, fore: 6 });

/** From here on its soles are under it, not toward us. */
const SOLES_DOWN = 0.45;
const standingToUs = (): LegPose[] =>
  sittingLegsToUs().map(({ leg }) => {
    const x = HIPS.front * (leg === "legL" ? -1 : 1);
    return {
      ...{ leg, toes: 0, near: true },
      ...{ hip: { x, y: HIPS.up }, foot: { x, y: ANKLE_FLAT } },
    };
  });
/** Its legs, `up` of the way from sitting (0) to standing (1). */
export function legsGettingUp(up: number): LegPose[] | undefined {
  if (up <= 0) return sittingLegsToUs();
  if (up >= 1) return undefined;
  const [sits, stands] = [sittingLegsToUs(), standingToUs()];
  return up < SOLES_DOWN
    ? legsBetween(stands, sits, 1 - up)
    : legsBetween(sits, stands, up);
}
/** And its body, that much of the way. */
export const bodyGettingUp = (s: MoveStage, id: Armed, up: number) =>
  seated(s, id, 1 - up);
