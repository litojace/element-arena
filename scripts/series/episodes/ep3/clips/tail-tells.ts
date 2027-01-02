/** What Coilemur's tail does while it holds Voltkit, by what its owner feels: it
 *  taps, or goes up in waves. What lies on the floor stays there. */
import { bump, clamp, ease } from "../../../engine/time";
import { waved } from "../props/coil-moves";
import type { CoilTail } from "../props/coil-tail";
import { HOLDS } from "../props/pulling-tail";

const TURN = Math.PI * 2;
/** From this share of its points on it is off the floor. */
const STANDS_FROM = ((HOLDS.lies ?? 0) + 1) / (HOLDS.spine.length - 1);

/** Only the tip: down and up again at each of these times, so many degrees. */
const TAP = { far: 26, lasts: 0.28 } as const;
export const taps = (t: number, at: readonly number[]): CoilTail => {
  const down = at.reduce(
    (sum, from) => sum + bump(t, from, from + TAP.lasts),
    0,
  );
  return waved(HOLDS, (share) => (share > 0.99 ? TAP.far * down : 0));
};

/** Wave after wave, from its root to its tip, since `from`. */
export interface Waves {
  from: number;
  /** Degrees at the tip, and how many a second. */
  far: number;
  pace: number;
}
/** The tip has each wave so much later than where the tail leaves the floor. */
const TIP_LATE = 0.32;
export const inWaves = (t: number, { from, far, pace }: Waves): CoilTail =>
  waved(HOLDS, (share) => {
    const k = clamp((share - STANDS_FROM) / (1 - STANDS_FROM)),
      at = t - from - TIP_LATE * k;
    return far * k * ease(at, 0, 0.18) * Math.sin(TURN * pace * at);
  });
