/** The weekly challenge's briefing: the rule first, then its first floor. */
import type { Snapshot } from "@arena/shared";
import type { SpireFloor } from "../../../../../packages/shared/src/spire";
import { t } from "../../i18n";
import { readyButton } from "../../briefing-ready";
import { menuIcon } from "../../menu-icons";
import { floorName } from "../../spire-climb";
import { actions, esc } from "../../ui/components";
import { secondTryRule } from "../second-try";
import type { Challenge } from "./challenge";
import { weeklyLevelName, weeklyRuleLine, weeklyRuleName } from "./words";

type Climb = NonNullable<NonNullable<Snapshot["raid"]>["spire"]>;

/** The floor as the challenge plays it: its first wave again, last (setWaves). */
export const challengeFloor = (
  { set }: Challenge,
  floor: SpireFloor | undefined,
) =>
  floor && set.extraWave && floor.waves.length
    ? { ...floor, waves: [...floor.waves, floor.waves[0]] }
    : floor;

export function challengeBriefing(
  c: Challenge,
  climb: Climb,
  o: { plan: string; who: string; solo: boolean; floor?: SpireFloor },
) {
  const rule = (icon: Parameters<typeof menuIcon>[0], text: string) =>
    `<li>${menuIcon(icon)}<span>${text}</span></li>`;
  const first = t("spire.floorTitle", {
    floor: `${c.place}/${c.of}`,
    name: esc(floorName(o.floor)),
  });
  const rules = [
    rule(
      "sparkle",
      t("spire.brief.blessingAfter", {
        blessing: `<b>${t("spire.brief.blessingWord")}</b>`,
      }),
    ),
    secondTryRule(climb),
    rule(
      "again",
      `${t(o.solo ? "spire.brief.reviveFloor" : "spire.brief.reviveAlly")} ${t("weekly.loss")}`,
    ),
  ].join("");
  return {
    // The title says the rule, so the line over it says the rest.
    kicker: `${t("weekly.kicker")} · ${weeklyLevelName(c.level)}`,
    title: esc(weeklyRuleName(c.rule)),
    body: `<div class="rc-body spire-briefing" tabindex="0" role="region" aria-label="${esc(t("weekly.brief.label"))}"><p class="spire-lead">${esc(weeklyRuleLine(c.rule))}</p><span class="ui-kicker">${first}</span>${o.plan}<ul class="spire-rules">${rules}</ul></div>`,
    actions: `<p class="ui-note rc-meta">${o.who}</p>${actions(readyButton(t("spire.brief.ready"), t("weekly.brief.ready")))}`,
  };
}
