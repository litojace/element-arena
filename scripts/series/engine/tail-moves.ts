/** Tails that bend, over time: from one pose to the next, swung along with a
 *  gait, their tips a moment late (engine/tail-chain.ts). */
import { ease, mix } from "./time";
import { following, type TailPose } from "./tail-chain";

/** Every pose here is told at so many places, so that any can turn into any. */
const TOLD_AT = 9;
function toldAt(bends: readonly number[], share: number) {
  const at = share * (bends.length - 1),
    i = Math.min(Math.max(0, bends.length - 2), Math.floor(at));
  return mix(bends[i], bends[i + 1] ?? bends[i], at - i);
}
/** `k` of the way from one pose to the other. */
export const tailBetween = (a: TailPose, b: TailPose, k: number): TailPose => ({
  ...(k < 0.5 ? a : b),
  ...((a.lit ?? b.lit) !== undefined && {
    lit: mix(a.lit ?? 1, b.lit ?? 1, k),
  }),
  bends: Array.from({ length: TOLD_AT }, (_, i) => {
    const share = i / (TOLD_AT - 1);
    return mix(toldAt(a.bends, share), toldAt(b.bends, share), k);
  }),
});
/** The same pose with its tip so many degrees up, its root as it was. */
export const swung = (pose: TailPose, by: number): TailPose => ({
  ...pose,
  bends: pose.bends.map((it, i) => it + (by * i) / (pose.bends.length - 1)),
});

/** From `at` on a tail goes into `pose`. */
export interface TailMove {
  at: number;
  pose: TailPose;
  /** In so many seconds; 0 at a cut. */
  over?: number;
  /** It goes past that pose and comes to rest: how far its tip, in degrees. */
  whips?: number;
}
const GOES_S = 0.35;
/** How fast it swings past, in radians a second, and how fast that dies. */
const WHIP = { swings: 13, dies: 4.5 } as const;
/** What those moves, in their order, make of a tail at `t`. */
export function tailThrough([first, ...moves]: readonly TailMove[], t: number) {
  let told = tailBetween(first.pose, first.pose, 0);
  for (const { at, pose, over = GOES_S, whips = 0 } of moves) {
    if (t < at) break;
    told = tailBetween(told, pose, over ? ease(t, at, at + over) : 1);
    const since = t - at;
    if (whips)
      told = swung(
        told,
        whips * Math.sin(since * WHIP.swings) * Math.exp(-since * WHIP.dies),
      );
  }
  return told;
}
/** What `told` says, the tip a moment late. What it did before the last of
 *  the `cuts` it does not bring along. */
export function lateTail(
  told: (t: number) => TailPose,
  t: number,
  cuts: readonly number[] = [],
): TailPose {
  const since = Math.max(0, ...cuts.filter((cut) => cut <= t));
  return following((then) => told(Math.max(since, then)), t);
}

/** A tail that goes through `moves`, its tip `sway(t)` degrees up with a step
 *  or a mood, all of it a moment late. */
export const movedTail = (
  moves: readonly TailMove[],
  t: number,
  {
    sway,
    cuts,
  }: { sway?: (t: number) => number; cuts?: readonly number[] } = {},
) =>
  lateTail(
    (then) => swung(tailThrough(moves, then), sway?.(then) ?? 0),
    t,
    cuts,
  );
