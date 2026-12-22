import type { Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../../packages/shared/src/raid";
import type { BossProp } from "../boss-kit";
import type { RaidCue } from "../raid-tracker";

/** What a boss's props are read from (raid-props.ts): two snapshots. */

export interface Place {
  x: number;
  y: number;
}
export interface Look {
  next: Snapshot;
  /** The time of the snapshot before. */
  was: number;
  last: RaidState;
  raid: RaidState;
  boss: Place;
}
export const prop = (
  name: BossProp,
  { x, y }: Place,
  more: { nth?: number; who?: string } = {},
): RaidCue => ({ what: "prop", prop: name, x, y, nth: 0, ...more });

interface Bubble extends Place {
  id: number;
  until: number;
}
/** A bubble that goes before its time was popped, or touched. */
export function popped(
  { next }: Look,
  before: readonly Bubble[] = [],
  now: readonly { id: number }[] = [],
): RaidCue[] {
  const left = new Set(now.map((b) => b.id));
  return before
    .filter((b) => !left.has(b.id) && b.until > next.time)
    .map((b) => prop("pop", b));
}
/** The last seconds before `at`, counted: which of `seconds` passed just now. */
export const counted = (
  { was, next }: Look,
  at: number,
  seconds: readonly number[],
) =>
  seconds.flatMap((left, nth) =>
    was < at - left && at - left <= next.time ? [nth] : [],
  );
