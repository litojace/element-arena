/** The end of a boss raid: cleared or not, one to four raiders. */
import type { Snapshot } from "@arena/shared";
import type { Journey } from "../../../../../packages/shared/src/journey";
import { t } from "../../i18n";
import { defeatTip } from "./raid-defeat-tip";
import { raidBossTitle } from "../../raid-words";
import { raidCast } from "./cast";
import { earned } from "./earned";
import { meIn, partyFoot } from "./party";
import { partyWin } from "./party-win";
import { num } from "./progress";
import { raidTable, teamDamage } from "./raid-table";
import { foremost } from "./status";
import type { EndView, Status } from "./view";
import { clock, count } from "./words";

export interface RaidFacts {
  state: Snapshot;
  myId: string;
  journey?: Journey;
}

/** How the clear's rewards, or a loss's own counts, are being saved. */
function rewardStatus(raid: NonNullable<Snapshot["raid"]>): Status | undefined {
  if (raid.result !== "victory")
    return raid.rewardStatus === "saved"
      ? { tone: "saved", text: t(`raid.result.savedStats.${raid.boss}`) }
      : undefined;
  if (raid.rewardStatus === "saved")
    return { tone: "saved", text: t("raid.result.saved") };
  return raid.rewardStatus === "unavailable"
    ? { tone: "error", text: t("raid.result.unsaved") }
    : { tone: "busy", text: t("raid.result.saving") };
}

export function raidEnd({ state: s, myId, journey }: RaidFacts): EndView {
  const raid = s.raid;
  if (!raid) throw new Error(`raidEnd: room ${s.code} is not a raid`);
  const me = meIn(s, myId, "raidEnd"),
    won = raid.result === "victory",
    got = earned({
      journey,
      ref: raid.resultId ? `raid:${raid.resultId}` : undefined,
      saving: s.activityStatus,
      eligible: s.activityEligible?.includes(myId) ?? true,
    }),
    friends = partyWin(raid, myId),
    { foot, setup, away, size } = partyFoot(s, me, {
      again: t("raid.result.again"),
      waitingLabel: t("raid.result.waitingLabel"),
      menu: t("raid.result.exit"),
      setup: t("raid.result.change"),
      setupLabel: t("raid.result.changeLabel"),
    });
  return {
    mood: won ? "win" : "loss",
    mode: {
      token: "raids",
      word: t("hub.mode.raid"),
      place: count("results.end.raiders", size),
    },
    title: won
      ? t("raid.result.won", { boss: raidBossTitle(raid) })
      : t(`raid.result.lost.${raid.boss}`),
    line: t(
      `results.end.raid.${won ? "cleared" : "survived"}.${size === 1 ? "solo" : "team"}`,
      {
        time: clock(raid.elapsed),
        damage: num(teamDamage(s)),
      },
    ),
    cast: raidCast(s, myId),
    moments: got.moments,
    rewards: [...friends.rewards, ...got.rewards],
    status: away ?? foremost(got.status, rewardStatus(raid)),
    note: won ? friends.note : { text: defeatTip(s) },
    ...foot,
    details: {
      table: raidTable(s, myId),
      facts: [
        { label: t("raid.result.revives"), value: num(raid.revives) },
        { label: t("raid.result.downs"), value: num(raid.downs) },
      ],
      progress: got.slow,
      lines: [
        ...got.lines,
        ...(size === 1 ? [t("raid.result.soloAgain")] : []),
      ],
      buttons: [setup],
    },
  };
}
