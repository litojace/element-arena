// From one of Fawnfare's poses into the next: every joint eased between
// the two, so a new move never snaps (poses.ts gives each pose; the rig
// asks for a mix only while a move is new).
import type { LegPose, Pose } from "./poses";

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixAll = <T extends Record<string, number>>(a: T, b: T, k: number) =>
  Object.fromEntries(
    Object.keys(b).map((key) => [key, mix(a[key], b[key], k)]),
  ) as T;

/** Two planted legs slide; a leg that changes kind changes half way. */
function mixLeg(a: LegPose | undefined, b: LegPose, k: number): LegPose {
  if (a?.kind === "plant" && b.kind === "plant")
    return {
      kind: "plant",
      dx: mix(a.dx, b.dx, k),
      lift: mix(a.lift, b.lift, k),
    };
  return a && k < 0.5 ? a : b;
}

/** `k` 0 is `from`, 1 is `to`. The face is the new move's at once. */
export function mixPose(from: Pose, to: Pose, k: number): Pose {
  return {
    expression: to.expression,
    eyes: to.eyes,
    ears: to.ears,
    root: mixAll(from.root, to.root, k),
    body: mixAll(from.body, to.body, k),
    head: mixAll(from.head, to.head, k),
    fork: mix(from.fork, to.fork, k),
    forkReach: {
      length: mix(from.forkReach.length, to.forkReach.length, k),
      whole: to.forkReach.whole,
    },
    tail: mix(from.tail, to.tail, k),
    legs: Object.fromEntries(
      Object.entries(to.legs).map(([leg, b]) => [
        leg,
        mixLeg(from.legs[leg], b, k),
      ]),
    ),
  };
}
