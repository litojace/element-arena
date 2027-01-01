/** The box at somebody's paws is drawn in its holder's picture as from camera A.
 *  From lower down the marble before it is seen flatter, and the box would hang
 *  over the bench's edge: then holder and box stand that much farther back, as
 *  they are to each other. */
import type { Placed } from "../../../engine/stage";
import { clamp } from "../../../engine/time";
import type { BoxView } from "../../../props/box-view";
import { BENCH } from "../kitchen-map";
import { groundUnder } from "../kitchen/ground-under";
import type { Lens, Place } from "../kitchen/lens";
import { CM } from "../kitchen/surfaces";
import { boxCorners, type HeldBox } from "./held-box";

/** Its own line, and a hair of marble before it, in cm. */
const BEFORE_IT = 1,
  /** With so much of the line on the marble it may stay where it is; from there
   *  on it goes back by small steps, never at once. */
  LINE = 0.3,
  STEEP = 3;

/** How far the box's lowest corner is over the bench's edge line toward us, in
 *  cm at its holder's; under 0 it is on the marble. None but for a box on the
 *  bench, seen from our side. */
export function overTheEdge(
  lens: Lens,
  p: Placed,
  foot: Place,
  box: HeldBox,
  view: BoxView,
) {
  const lowest =
    (Math.max(...boxCorners(p, box, view).map(({ y }) => y)) - p.y) /
    (p.tall / CM);
  return pastTheEdge(lens, foot, lowest);
}
/** The same for a picture whose lowest spot is `lowest` cm under its foot's
 *  line. */
function pastTheEdge({ eye, looks }: Lens, foot: Place, lowest: number) {
  if (looks !== "wall" || groundUnder(foot) !== BENCH.tall) return -Infinity;
  // (The foot of one in the air is that much over the marble.)
  const edge =
    (foot.up -
      eye.up +
      ((eye.up - BENCH.tall) * (eye.y - foot.y)) / (eye.y - BENCH.front)) *
    CM;
  return lowest - edge;
}
const raisedFor = (over: number) =>
  clamp(STEEP * (over + LINE), 0, Math.max(0, over + BEFORE_IT)) / CM;
/** So much higher in the picture both stand, in units. */
export const raisedOntoMarble = (...asked: Parameters<typeof overTheEdge>) =>
  raisedFor(overTheEdge(...asked));
/** So much higher a box nobody holds stands there: as at somebody's paws, so it
 *  stays where it is when they let go of it or come back. */
export const aloneOntoMarble = (...asked: Parameters<typeof pastTheEdge>) =>
  raisedFor(pastTheEdge(...asked));
