/**
 * What the build check finds and somebody has looked at and let stand: one
 * gesture of one arm, never a rule. Each is named in its episode's own list
 * (episodes/ep1/build-accepted.ts) and still told by the check.
 */
import type { Broken, Rule } from "./build-rules";

export interface Accepted {
  /** The gesture, in seconds of the film. */
  from: number;
  to: number;
  who: string;
  arm: "armL" | "armR";
  rule: Rule;
  /** What was seen, at least: anything less is a fault again. */
  least: number;
  why: string;
}

export const acceptedAs = (
  { rule, by }: Broken,
  t: number | undefined,
  list: readonly Accepted[],
) =>
  t === undefined || !by
    ? undefined
    : list.find(
        (it) =>
          it.rule === rule &&
          it.who === by.who &&
          it.arm === by.arm &&
          t >= it.from &&
          t <= it.to &&
          by.much >= it.least,
      );
