/** Where on the roof a spot of Coilemur's tail is. */
import { alongSpine } from "../../../../../apps/client/src/champion-redesign/kit";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import type { Place } from "../../ep2/kitchen/lens";
import type { CoilTail } from "./coil-tail";

/** The tail's root from its owner's feet, and one of the tail's own units, in
 *  heights. */
const ROOT = { up: 0.1 } as const,
  UNIT = BODY_ART_IN_RIG / RIG_TALL;
/** `along`: a share of its length from the root; `off`: from there, in its own
 *  units, to the picture's right and down. */
export function spotOnTail(
  owner: Place,
  { spine }: CoilTail,
  along: number,
  [right, down]: readonly [number, number] = [0, 0],
): Place {
  const [{ x, y }] = alongSpine(spine, 1, [along, along]);
  return {
    ...owner,
    x: owner.x + (x + right) * UNIT,
    up: owner.up + ROOT.up - (y + down) * UNIT,
  };
}
