/**
 * The end of a weekly challenge: how far you got, what this week paid and
 * the weeks you have finished. A climb's own end is spire-end.ts.
 */
import type { Snapshot } from "@arena/shared";
import { SPIRE_FLOORS } from "../../../../../packages/shared/src/spire";
import type { SpireSetState } from "../../../../../packages/shared/src/spire-floor-set";
import {
  nextWeeklyPrize,
  type SpireWeeklyProgress,
} from "../../../../../packages/shared/src/spire-weekly";
import { t } from "../../i18n";
import { floorName, held } from "../../spire-climb";
import { spirePrizes } from "../../spire/prizes";
import {
  challengeOf,
  challengeTitle,
  type Challenge,
} from "../../spire/weekly/challenge";
import { nextPaidFloor, weeklyRecord } from "../../spire/weekly/record";
import type { SpireViewer } from "../../spire/viewer";
import { weeklyLevelName } from "../../spire/weekly/words";
import { raidCast } from "./cast";
import { momentsOf } from "./moments";
import { meIn, partyFoot } from "./party";
import { partyWin } from "./party-win";
import { coinsProgress, num } from "./progress";
import type { EndView, Progress, Status } from "./view";
import { clock } from "./words";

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
/** Weeks finished, of those the next prize asks for. */
function weeksProgress(weeks: number): Progress {
  const prize = nextWeeklyPrize(weeks);
  return {
    id: "best",
    label: t(prize ? "weekly.end.toTitle" : "weekly.end.weeks"),
    name: prize ? `${weeks}/${prize.weeks}` : String(weeks),
  };
}
/** What going again is for: the next floor that pays, or nothing more. */
function goingAgain(won: boolean, record: SpireWeeklyProgress) {
  const next = nextPaidFloor(record);
  if (!next)
    return { ready: t("weekly.end.paid"), note: { text: t("weekly.allDone") } };
  return won
    ? undefined
    : {
        ready: t("results.end.fromFloor", { floor: 1 }),
        note: {
          text: t("weekly.end.next", {
            place: next.place,
            coins: num(next.coins),
          }),
        },
      };
}

export function weeklyEnd({
  state,
  myId,
  viewer = {},
}: {
  state: Snapshot;
  myId: string;
  viewer?: SpireViewer;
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
    record = weeklyRecord(viewer.weekly, c.set, myId),
    // Nobody signed in: no weeks are counted.
    weeks = viewer.weekly || claims.length ? [weeksProgress(record.weeks)] : [],
    again = goingAgain(won, record),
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
    again?.note,
  ].filter((n) => !!n);
  const moments = momentsOf({
      items: spirePrizes(claims.flatMap((claim) => claim.items)),
      titles: claims
        .flatMap((claim) => claim.titles)
        .map((name) => ({ name, note: t("results.slot.title") })),
    }),
    saving = saveStatus(c.set),
    // A prize over the numbers and a note under them fill a phone: only what
    // went wrong, or isn't done yet, is said as well.
    full = moments.length > 0 && !!note;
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
    moments,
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
      ...(won ? [] : [floorsProgress(c)]),
      ...weeks,
    ],
    status: away ?? (full && saving?.tone === "saved" ? undefined : saving),
    ...foot,
    ready: [foot.ready, again?.ready].filter((w) => !!w).join(" · "),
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
