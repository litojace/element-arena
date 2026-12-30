/** Who has feet or seat on something just now: the roof's floor, the cab's, or
 *  a quilt folded on it. */
import type { Actor } from "./roof-actors";

/** Up by more than this, in heights, one who stands is in the air. */
const IN_THE_AIR = 0.05;
export const onTheFloor = ({
  at,
  rides,
  tilt,
  sits = 0,
}: Pick<Actor, "at" | "rides" | "tilt" | "sits">) =>
  !tilt && (!!rides || sits >= 1 || at.up <= IN_THE_AIR);
