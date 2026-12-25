/** The end of a match or a raid somebody watched: who won, and the way out. */
import type { Snapshot } from "@arena/shared";
import { t } from "../../i18n";
import { raidBossTitle } from "../../raid-words";
import { seatTeam } from "../../room/pick-room-data";
import { podiumCast, raidCast, sideCast } from "./cast";
import { matchTable } from "./match-table";
import { pvpMode, scoreLine } from "./pvp-end";
import { raidTable } from "./raid-table";
import type { Details, EndView } from "./view";
import { clock } from "./words";

/** Nobody on the court is you. */
const NOBODY = "";

const shared = (s: Snapshot) => ({
  moments: [],
  rewards: [],
  leave: {
    id: "watch-stop",
    icon: "stop-watching" as const,
    label: t("settings.stopWatching"),
  },
  word: t("match.watch.eyebrow", { code: s.code }),
});
const only = (table: Details["table"]): Details => ({
  table,
  facts: [],
  progress: [],
  lines: [],
  buttons: [],
});

function watchedRaid(s: Snapshot): EndView {
  const raid = s.raid!,
    won = raid.result === "victory",
    boss = raidBossTitle(raid),
    { word, ...rest } = shared(s);
  return {
    ...rest,
    mood: won ? "win" : "loss",
    mode: {
      token: raid.spire ? "spire" : "raids",
      word,
      place: raid.spire ? t("spire.name") : t("hub.mode.raid"),
    },
    title: t(won ? "match.watch.raidWon" : "match.watch.raidLost", { boss }),
    line: `${clock(raid.elapsed)} · ${t("match.watch.revives", { n: raid.revives })}`,
    cast: raidCast(s, NOBODY),
    details: only(raidTable(s, NOBODY)),
  };
}

function watchedMatch(s: Snapshot): EndView {
  const teams = s.mode === "teams",
    team = s.winnerTeam ?? 0,
    winner = teams
      ? s.players.find((p) => seatTeam(s, p) === team)
      : s.players.find((p) => p.id === s.winner),
    { word, ...rest } = shared(s),
    mode = pvpMode(s);
  return {
    ...rest,
    mood: "win",
    mode: { token: mode.token, word, place: mode.word },
    title: teams
      ? t(team === 1 ? "match.win.red" : "match.win.blue")
      : t("match.win.player", { name: winner?.name ?? "" }),
    // A free-for-all's rounds are on its podium.
    line: winner && s.mode !== "ffa" ? scoreLine(s, winner) : "",
    cast:
      s.mode === "ffa"
        ? podiumCast(s, NOBODY)
        : sideCast(s, winner ? seatTeam(s, winner) : team, NOBODY, "win"),
    details: only(matchTable(s, NOBODY)),
  };
}

export const watchEnd = (s: Snapshot): EndView =>
  s.raid ? watchedRaid(s) : watchedMatch(s);
