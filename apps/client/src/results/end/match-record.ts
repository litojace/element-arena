/** What a finished match is remembered by: its MVP, and how its saving went. */
import type { Fighter } from "@arena/shared";
import type { MatchReportReply } from "../../../../../packages/shared/src/accounts";

/** Most valuable player: most damage dealt, KOs breaking ties. */
export function mvpOf(players: Fighter[]) {
  return [...players].sort(
    (a, b) =>
      b.stats.dealt - a.stats.dealt || (b.stats.kos ?? 0) - (a.stats.kos ?? 0),
  )[0];
}

export type RecordState =
  | { status: "pending" }
  | { status: "done"; reply: MatchReportReply }
  | { status: "unavailable"; message: string };
