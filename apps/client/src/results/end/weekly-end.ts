/**
 * The end of a weekly challenge: how far you got, what this week paid and
 * the weeks you have finished. A climb's own end is spire-end.ts.
 */
import type { Snapshot } from "@arena/shared";
import { SPIRE_FLOORS } from "../../../../../packages/shared/src/spire";
import type {
  SpireSetClaim,
  SpireSetState,
} from "../../../../../packages/shared/src/spire-floor-set";
import {
  nextWeeklyPrize,
  SPIRE_WEEKLY_REWARDS,
} from "../../../../../packages/shared/src/spire-weekly";
import { t } from "../../i18n";
import { floorName, held } from "../../spire-climb";
import { spirePrizes } from "../../spire/prizes";
import {
  challengeOf,
  challengeTitle,
  type Challenge,
} from "../../spire/weekly/challenge";
import { weeklyLevelName } from "../../spire/weekly/words";
import { raidCast } from "./cast";
import { momentsOf } from "./moments";
import { meIn, partyFoot } from "./party";
import { partyWin } from "./party-win";
import { coinsProgress, num } from "./progress";
import type { EndView, Progress, Status } from "./view";
import { clock, count } from "./words";

/** How the floors are being saved: one that failed is said, whatever the rest did. */
function saveStatus({ saves = [] }: SpireSetState): Status | undefined {
  if (!saves.length) return undefined;
  if (saves.some((s) => s.status === "saving"))
    return { tone: "busy", text: t("spire.end.saving") };
  return saves.some((s) => s.status === "unavailable")
    ? { tone: "error", text: t("weekly.end.saveFailed") }
    : { tone: "saved", text: t("weekly.end.saved") };
}
/** A run that fell short: the floors it cleared. */
const floorsProgress = (c: Challenge): Progress => ({
  id: "best",
  label: t("weekly.end.floors"),
  name: `${c.set.cleared}/${c.of}`,
});
/** What the next floor with a prize pays: a run that fell short sees it. */
function nextFloorPrize(c: Challenge) {
  const next = SPIRE_WEEKLY_REWARDS.find((r) => r.place > c.set.cleared);
  return (
    next && {
      text: t("weekly.end.next", { place: next.place, coins: num(next.coins) }),
    }
  );
}
/** Weeks finished, and how far the next prize is. */
function weeksProgress(claims: SpireSetClaim[]): Progress | undefined {
  const last = claims.at(-1);
  if (!last?.weeks) return undefined;
  const prize = nextWeeklyPrize(last.weeks);
  return {
    id: "best",
    label: t("weekly.end.weeks"),
    name: String(last.weeks),
    note: prize && count("weekly.next", prize.weeks - last.weeks),
  };
}

export function weeklyEnd({
  state,
  myId,
}: {
  state: Snapshot;
  myId: string;
}): EndView {
  const raid = state.raid,
    s = raid?.spire,
    c = challengeOf(s);
  if (!raid || !s || !c)
    throw new Error(`weeklyEnd: room ${state.code} plays no weekly challenge`);
  const me = meIn(state, myId, "weeklyEnd"),
    won = raid.result === "victory",
    claims = (c.set.saves ?? []).flatMap((v) =>
      (v.claims ?? []).filter((claim) => claim.playerId === myId),
    ),
    coins = claims.reduce((n, claim) => n + claim.coins, 0),
    shards = claims.reduce((n, claim) => n + claim.shards, 0),
    weeks = weeksProgress(claims),
    friends = partyWin(raid, myId),
    { foot, setup, away } = partyFoot(state, me, {
      again: t("weekly.end.again"),
      waitingLabel: t("spire.end.waitingLabel"),
      menu: t("spire.end.menu"),
      setup: t("spire.end.setup"),
      setupLabel: t("spire.end.setupLabel"),
    });
  // One line fits on the screen: the others are in Details.
  const [note, ...later] = [
    claims.some((claim) => claim.mark)
      ? { text: t("weekly.end.mark") }
      : undefined,
    friends.note,
    won ? undefined : nextFloorPrize(c),
    weeks?.note ? { text: weeks.note } : undefined,
  ].filter((n) => !!n);
  return {
    mood: won ? "win" : "loss",
    title: won
      ? t(c.level === "hard" ? "weekly.end.wonHard" : "weekly.end.won")
      : t("weekly.end.held", { place: c.place, of: c.of }),
    line: `${weeklyLevelName(c.level)} · ${t("spire.end.time")} ${clock(s.climbSeconds)}`,
    mode: {
      token: "spire",
      word: t("spire.name"),
      place: challengeTitle(c),
    },
    cast: raidCast(state, myId),
    moments: momentsOf({
      items: spirePrizes(claims.flatMap((claim) => claim.items)),
      titles: claims
        .flatMap((claim) => claim.titles)
        .map((name) => ({ name, note: t("results.slot.title") })),
    }),
    rewards: [
      ...(coins ? [coinsProgress(coins, t("weekly.end.prize"))] : []),
      ...(shards
        ? [
            {
              id: "shards" as const,
              label: t("misc.price.shards"),
              gain: `+${num(shards)}`,
            },
          ]
        : []),
      ...friends.rewards,
      ...(!won ? [floorsProgress(c)] : weeks ? [weeks] : []),
    ],
    status: away ?? saveStatus(c.set),
    ...foot,
    note,
    details: {
      facts: [
        {
          label: t("weekly.end.floors"),
          value: `${c.set.cleared}/${c.of}`,
        },
        { label: t("spire.end.time"), value: clock(s.climbSeconds) },
        { label: t("spire.end.downs"), value: num(raid.downs) },
        { label: t("spire.end.blessings"), value: held(state, myId) },
      ],
      progress: [],
      lines: [
        ...(won
          ? []
          : [
              t("spire.floorTitle", {
                floor: `${c.place}/${c.of}`,
                name: floorName(SPIRE_FLOORS[s.floor]),
              }),
            ]),
        ...later.map((n) => n.text),
      ],
      buttons: [setup],
    },
  };
}
