/** The Details table of a match between fighters: who did what. */
import type { Fighter, Snapshot } from "@arena/shared";
import { t } from "../../i18n";
import { mvpOf } from "../../match-recap";
import { seatTeam } from "../../room/pick-room-data";
import { rowOf } from "./table-row";
import type { EndTable } from "./view";

const recapHead = (key: "dealt" | "taken" | "kos" | "combos") => ({
  label: t(`results.recap.${key}`),
  title: t(`results.recap.${key}.title`),
});

/**
 * A match: you first, then your side; damage dealt and taken, knockouts and
 * combos, and in a free-for-all the rounds each one won.
 */
export function matchTable(s: Snapshot, myId: string): EndTable {
  const me = s.players.find((p) => p.id === myId),
    mvp = mvpOf(s.players),
    mine = (p: Fighter) => !!me && seatTeam(s, p) === seatTeam(s, me),
    rounds = s.mode === "ffa";
  const order = [...s.players].sort(
    (a, b) =>
      Number(b.id === myId) - Number(a.id === myId) ||
      Number(mine(b)) - Number(mine(a)),
  );
  const firstRival = me ? order.findIndex((p) => !mine(p)) : -1;
  return {
    head: [
      ...(rounds
        ? [
            {
              label: t("results.standings.wins"),
              title: t("results.standings.wins"),
            },
          ]
        : []),
      ...(["dealt", "taken", "kos", "combos"] as const).map(recapHead),
    ],
    rows: order.map((p, i) => ({
      ...rowOf(p, myId),
      tags: p === mvp && p.stats.dealt > 0 ? ["MVP"] : [],
      startsSide: i === firstRival && i > 1,
      cells: [
        ...(rounds ? [s.scores[p.id] ?? 0] : []),
        Math.round(p.stats.dealt),
        Math.round(p.stats.received),
        p.stats.kos ?? 0,
        p.stats.combos ?? 0,
      ].map((value) => ({ value })),
    })),
  };
}
