/**
 * Your weekly challenge as this room leaves it: the account's copy with the
 * floors the server has just saved, before that copy is read again (Play
 * again starts from it).
 */
import type { SpireSetState } from "../../../../../packages/shared/src/spire-floor-set";
import {
  SPIRE_WEEKLY_FLOORS,
  SPIRE_WEEKLY_REWARDS,
  type SpireWeeklyProgress,
} from "../../../../../packages/shared/src/spire-weekly";

/** A run's saved floors: the furthest one, and what each gave you. */
function savedOn(set: SpireSetState, myId: string) {
  const saved = (set.saves ?? []).filter((v) => v.status === "saved"),
    mine = saved.flatMap(({ place, claims = [] }) => {
      const claim = claims.find((c) => c.playerId === myId);
      return claim ? [{ place, claim }] : [];
    });
  return {
    reached: Math.max(0, ...mine.map((v) => v.place)),
    weeks: mine.at(-1)?.claim.weeks,
    mark: mine.some((v) => v.claim.mark),
  };
}
/** `set.id` is its week's Monday (spireWeeklySet). */
export function weeklyRecord(
  account: SpireWeeklyProgress | undefined,
  set: SpireSetState,
  myId: string,
): SpireWeeklyProgress {
  const run = savedOn(set, myId),
    // A copy from last week says nothing of this one's floors.
    week = account?.week === set.id ? account : undefined;
  return {
    week: set.id,
    // Saving a floor pays every one before it too (arena_record_spire_weekly).
    places: Array.from({ length: SPIRE_WEEKLY_FLOORS }, (_, i) => i + 1).filter(
      (n) => n <= run.reached || week?.places.includes(n),
    ),
    hard: run.mark || !!week?.hard,
    weeks: run.weeks ?? account?.weeks ?? 0,
    hardWeeks: (account?.hardWeeks ?? 0) + Number(run.mark && !week?.hard),
  };
}
/** The next floor that still pays this week; none: every prize is yours. */
export const nextPaidFloor = ({ places }: SpireWeeklyProgress) =>
  SPIRE_WEEKLY_REWARDS.find((r) => !places.includes(r.place));
