/** Coilemur's long tail over time: from one shape to the next, and its wag, a
 *  wave that runs from its root to its tip. */
import { clamp, mix } from "../../../engine/time";
import type { CoilTail } from "./coil-tail";

/** `k` of the way from one shape to the other; over 1 it goes past it. */
export function coilBetween(a: CoilTail, b: CoilTail, k: number): CoilTail {
  if (a.spine.length !== b.spine.length)
    throw new Error(
      `A tail of ${a.spine.length} points can't become one of ${b.spine.length}`,
    );
  return {
    ...(k < 0.5 ? a : b),
    spine: a.spine.map(([x, y, half], i) => {
      const [toX, toY, toHalf] = b.spine[i];
      return [
        mix(x, toX, k),
        mix(y, toY, k),
        mix(half, toHalf, clamp(k)),
      ] as const;
    }),
  };
}
/** `bendsBy` tells how many degrees, clockwise, a spot is turned that is such a
 *  share of its points from the root: the first stays. Each piece keeps its
 *  length, so it bends and never stretches. */
export function waved(
  tail: CoilTail,
  bendsBy: (share: number) => number,
): CoilTail {
  const { spine } = tail,
    last = spine.length - 1;
  let [x, y] = spine[0];
  return {
    ...tail,
    spine: spine.map(([toX, toY, half], i) => {
      if (!i) return [x, y, half] as const;
      const turn = (bendsBy(i / last) * Math.PI) / 180,
        dx = toX - spine[i - 1][0],
        dy = toY - spine[i - 1][1];
      x += dx * Math.cos(turn) - dy * Math.sin(turn);
      y += dx * Math.sin(turn) + dy * Math.cos(turn);
      return [x, y, half] as const;
    }),
  };
}
/** How a tail wags: so many degrees at its tip, so many times a second. */
export interface Wag {
  far: number;
  pace: number;
}
/** The tip comes so much later than the root, in seconds. */
const TIP_LATE = 0.26;
/** `wagAt` tells the wag's own clock, in whole waves, and how far it goes. */
export const wagging = (
  tail: CoilTail,
  wagAt: (t: number) => { waves: number; far: number },
  t: number,
): CoilTail =>
  waved(tail, (share) => {
    const { waves, far } = wagAt(t - TIP_LATE * share);
    return far * share * Math.sin(2 * Math.PI * waves);
  });
/** The same way all the time. */
export const steadily =
  ({ far, pace }: Wag) =>
  (t: number) => ({ waves: pace * t, far });
