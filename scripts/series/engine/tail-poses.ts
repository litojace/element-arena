/**
 * How a tail says a small thing, for all who have one that bends: headings from
 * the root to the tip (engine/tail-chain.ts). Never so big that it takes the
 * look from a face or a line. A scene may bend its own.
 */
import type { TailPose } from "./tail-chain";

const bends = (...it: number[]): TailPose => ({ bends: it });
export const TAILS = {
  /** At ease: along the ground, its tip up. */
  rests: bends(-20, -6, 12, 48, 78),
  /** Along the ground nearly to its end: sad, or asleep. */
  low: bends(-22, -6, 0, 10, 58),
  /** Pleased: the tip curls over. */
  pleased: bends(-20, -12, -4, 36, 104),
  /** Fright or anger: up and stiff. */
  stiff: bends(0, 2, 6, 44, 94),
  /** Out behind as counterweight, for a push, a lean or a throw. */
  counters: bends(-12, 0, 8, 26, 62),
  /** Behind one who runs, off the ground. */
  streams: bends(12, 14, 2, 8, 44),
  /** Over the edge of what one sits or stands on, its tip up again. */
  hangs: bends(-10, -22, -56, -40, 16),
} as const satisfies Record<string, TailPose>;

/** A slow sway at rest, `far` degrees at the tip. */
export const swaying = (
  { bends, ...pose }: TailPose,
  t: number,
  far = 7,
): TailPose => ({
  ...pose,
  bends: bends.map(
    (it, i) => it + (far * Math.sin(t * 1.7) * i) / (bends.length - 1),
  ),
});
