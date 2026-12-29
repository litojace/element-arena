import { bossName } from "../raid-words";
import type { RaidBossId } from "../../../../packages/shared/src/raid";
import { bossBriefing } from "../raid-briefing";
import { SOLO_NO_REVIVE, soloRevives } from "../raid-solo";
import type { SpireSetDifficulty } from "../../../../packages/shared/src/spire-floor-set";
import { spireWeekly } from "../../../../packages/shared/src/spire-weekly";
import { t } from "../i18n";
import {
  weeklyLevelName,
  weeklyRuleLine,
  weeklyRuleName,
} from "../spire/weekly/words";
import type { ConfirmOptions } from "../ui/components";

/**
 * Starting solo from the Raids or Spire page (owner, 6 Dec 2026): one
 * confirm that holds the briefing's tips and the revive rule, then Start
 * goes straight into the fight (the briefing's "I'm ready" step is skipped
 * for that start: main.ts, soloBriefing). Not a danger confirm: nothing is
 * lost by starting. A party start keeps its ready step instead.
 *
 * The tips are the briefing's own lines (raid.how.<boss>.*, spire.brief.*),
 * trusted translations with their markup, as the briefing shows them.
 */
const rule = (text: string, warn: boolean) =>
  `<p class="solo-start-rule${warn ? " is-warning" : ""}" role="note">${text}</p>`;

export function raidSoloConfirm(boss: RaidBossId): ConfirmOptions {
  const g = bossBriefing(boss, true);
  const revive = soloRevives(boss);
  return {
    kicker: t("raid.confirm.kicker"),
    title: t("raid.confirm.title", { boss: bossName(boss) }),
    lines: [],
    extra: `<div class="solo-start" data-solo-start="raid"><p class="solo-start-goal"><b>${t("raid.brief.goal")}</b> ${g.goal}</p><ol class="solo-start-steps">${g.steps
      .map((s) => `<li><b>${s.title}</b> ${s.action}</li>`)
      .join(
        "",
      )}</ol><p class="solo-start-goal"><b>${t("raid.brief.alive")}</b> ${g.avoid}</p></div>${rule(revive ? t("raid.playHow.solo.revive") : SOLO_NO_REVIVE, !revive)}`,
    confirm: t("raid.confirm.start"),
    confirmIcon: "battle",
  };
}

/** The week's challenge: its rule in place of the climb's tips. */
export function weeklySoloConfirm(level: SpireSetDifficulty): ConfirmOptions {
  const week = spireWeekly().rule;
  return {
    kicker: `${t("weekly.kicker")} · ${weeklyLevelName(level)}`,
    title: weeklyRuleName(week),
    lines: [],
    extra: `<div class="solo-start" data-solo-start="weekly"><p>${weeklyRuleLine(week)}</p><ul class="solo-start-steps"><li>${t("spire.brief.blessingAfter", { blessing: `<b>${t("spire.brief.blessingWord")}</b>` })}</li><li>${t("spire.brief.reviveFloor")}</li><li>${t("spire.brief.secondTry")}</li></ul></div>${rule(t("weekly.loss"), false)}`,
    confirm: t("raid.confirm.start"),
    confirmIcon: "battle",
  };
}

export function spireSoloConfirm(floor: number): ConfirmOptions {
  return {
    kicker: t("spire.confirm.kicker"),
    title: t("spire.start.climbFrom", { floor }),
    lines: [],
    extra: `<div class="solo-start" data-solo-start="spire"><p>${t("spire.brief.lead")}</p><ul class="solo-start-steps"><li>${t("spire.brief.blessingAfter", { blessing: `<b>${t("spire.brief.blessingWord")}</b>` })}</li><li>${t("spire.brief.saved", { saved: `<b>${t("spire.brief.savedWord")}</b>` })}</li><li>${t("spire.brief.reviveFloor")} ${t("spire.brief.defeatEnds")}</li></ul></div>${rule(t("spire.confirm.ascendant"), true)}`,
    confirm: t("raid.confirm.start"),
    confirmIcon: "battle",
  };
}
