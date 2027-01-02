/** Which part of Coilemur's tail its copper rings go round. */
import { alongSpine } from "../../../../../apps/client/src/champion-redesign/kit";
import type { Spine } from "../../../../../apps/client/src/champion-redesign/plush/materials";

/** Its first ring is this share of the way along it. */
export const WOUND_FROM = 0.13;
/** Copper past a ring's middle, and the bare tip after it, in halves of the
 *  tail's width there: as long a pale end as the game gives it. */
const RING_HALF = 0.58,
  BARE_TIP = 1.4;
const LOOKS = 200;
/** Where its last ring sits, as a share of its spine. The spine's points are
 *  not evenly apart, so the bare tip is measured, not a share of them. */
export function lastRingAt(spine: Spine): number {
  const steps = LOOKS,
    places = alongSpine(spine, steps + 1),
    bare = (RING_HALF + BARE_TIP) * places[steps].half;
  let at = steps;
  for (let gone = 0; at > 0 && gone < bare; at--)
    gone += Math.hypot(
      places[at].x - places[at - 1].x,
      places[at].y - places[at - 1].y,
    );
  return at / steps;
}
/** Its rings when they lie `every` so many units apart from the last one on
 *  toward the root, as shares of its spine: they go along with its tip. */
export function ringsFromTip(spine: Spine, every: number): number[] {
  const places = alongSpine(spine, LOOKS + 1),
    last = Math.round(lastRingAt(spine) * LOOKS),
    rings = [last / LOOKS];
  for (let at = last, gone = 0; at > 0; at--) {
    gone += Math.hypot(
      places[at].x - places[at - 1].x,
      places[at].y - places[at - 1].y,
    );
    if (gone < every) continue;
    gone -= every;
    rings.push((at - 1) / LOOKS);
  }
  return rings;
}
