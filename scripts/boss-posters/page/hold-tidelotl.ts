// In the harness page: Tidelotl for its poster. It is all solids, so its rig
// paints and lays every part as before, only seen from the poster's low eye:
// from the battle's height its far legs would hang over the poster's floor.
import { DEG, viewAt } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  CLAW_VIEWS,
  FACED,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/shape";

/** Turns every view of its rig to look down on it by `down` degrees. A cut has its page to itself. */
export function holdTidelotl<T>(design: T, down: number): T {
  for (const views of [FACED, CLAW_VIEWS])
    views.forEach(({ yaw, index }, i) => {
      views[i] = viewAt(yaw, index, down * DEG);
    });
  return design;
}
