/** Where a Spire room's party starts, checked against its saved progress. */
import {
  spireStartFrom,
  spireZoneTop,
  type SpireMember,
} from "../../../packages/shared/src/spire.js";
import type { SpireRoom } from "./spire.js";
import { weeklyProblem } from "./spire-weekly.js";

/** Without storage (`members` null) only zone 1 opens, from floor 1. */
function climbPlan(zone: number, members: readonly SpireMember[] | null) {
  if (members) return spireStartFrom(members, zone);
  return zone === 1
    ? { ok: true, startFloor: 1, ceiling: spireZoneTop(1) }
    : {
        ok: false,
        startFloor: 1,
        ceiling: 0,
        reason: "Climbing past zone 1 needs your saved progress.",
      };
}
/**
 * Get the room ready to start for this party, or answer why it can't.
 * `members` was read from storage, never from a client; null: unreadable.
 */
export function prepareSpire(
  arena: SpireRoom,
  members: readonly SpireMember[] | null,
): string | undefined {
  const s = arena.spire.state;
  if (s.set) return (s.problem = weeklyProblem(arena, members));
  const plan = climbPlan(arena.zone, members);
  if (!plan.ok) return plan.reason;
  arena.configureSpire(plan);
  return undefined;
}
