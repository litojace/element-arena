// From one of Fawnfare's poses into the next: every joint eased between
// the two, so a new move never snaps (poses.ts gives each pose; the rig
// asks for a mix only while a move is new).
import { LEG_NAMES, type LegName, type LegPose } from "./legs";
import type { Pose } from "./poses";

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixAll = <T extends object>(a: T, b: T, k: number) =>
  Object.fromEntries(
    (Object.keys(b) as (keyof T)[]).map((key) => [
      key,
      mix(a[key] as number, b[key] as number, k),
    ]),
  ) as T;

/** `k` 0 is `from`, 1 is `to`. The face is the new move's at once. */
export function mixPose(from: Pose, to: Pose, k: number): Pose {
  return {
    expression: to.expression,
    eyes: to.eyes,
    root: mixAll(from.root, to.root, k),
    body: mixAll(from.body, to.body, k),
    neck: mixAll(from.neck, to.neck, k),
    throat: mixAll(from.throat, to.throat, k),
    head: mixAll(from.head, to.head, k),
    ears: mixAll(from.ears, to.ears, k),
    fork: mix(from.fork, to.fork, k),
    tail: mix(from.tail, to.tail, k),
    legs: Object.fromEntries(
      LEG_NAMES.map((leg) => [leg, mixAll(from.legs[leg], to.legs[leg], k)]),
    ) as Record<LegName, LegPose>,
  };
}
