import {
  playerLevel,
  type Journey,
} from "../../../../../packages/shared/src/journey";

/** What a finished match or raid earned, from the journey's recent rows. */
export interface XpAward {
  /** The run's own XP (0 for a first win quicker than 20 seconds). */
  run: number;
  /** A new player's First Win XP (migration 20261126120000). */
  firstWin: number;
  /** Daily missions the run completed. */
  missions: number;
  /** Daily Spark on all of it. */
  spark: number;
  gained: number;
  /** Total XP just before and just after the award. */
  xpBefore: number;
  xpAfter: number;
  /** Levels before and after. */
  before: number;
  after: number;
}
/**
 * The award saved for `ref` ("match:<id>", a raid run), or null while it
 * hasn't arrived (or the run earned nothing).
 */
export function xpAward(
  j: Journey | undefined,
  ref: string | undefined,
): XpAward | null {
  if (!j || !ref) return null;
  // The run's own rows: its XP and, for a new player's first win, the First
  // Win XP that tops them up to level 2 (migration 20261126120000). A first
  // win quicker than 20 seconds has only the second.
  const own = j.recent.filter((r) => r.ref === ref && r.source !== "spark");
  const award = own[0];
  if (!award) return null;
  const batch = j.recent.filter(
    (r) => r.at === award.at && (r.ref === ref || r.source === "mission"),
  );
  // Daily Spark bonuses are their own rows, saved as "<source>:<ref>".
  const sparks = j.recent.filter(
    (r) =>
      r.source === "spark" &&
      batch.some((b) => r.ref === `${b.source}:${b.ref}`),
  );
  const sum = (rows: typeof own) => rows.reduce((n, r) => n + r.amount, 0);
  const firstWin = sum(own.filter((r) => r.source === "first-win")),
    run = sum(own) - firstWin,
    missions = sum(batch.filter((r) => r.ref !== ref)),
    spark = sum(sparks),
    gained = run + firstWin + missions + spark;
  const later = sum(
    j.recent.filter((r) => Date.parse(r.at) > Date.parse(award.at)),
  );
  const xpAfter = Math.max(0, j.xp - later),
    xpBefore = Math.max(0, xpAfter - gained);
  return {
    run,
    firstWin,
    missions,
    spark,
    gained,
    xpBefore,
    xpAfter,
    before: playerLevel(xpBefore).level,
    after: playerLevel(xpAfter).level,
  };
}
