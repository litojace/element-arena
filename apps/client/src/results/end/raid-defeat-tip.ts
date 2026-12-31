import type { Snapshot } from "@arena/shared";
import type { RaidAttack } from "../../../../../packages/shared/src/raid";
import { t } from "../../i18n";
import { attackName, attackTip } from "../../raid-words";

/** Why the run was lost, from what downed people most. */
export function defeatTip(state: Snapshot) {
  const r = state.raid!;
  const causes = new Map<RaidAttack, number>();
  for (const d of Object.values(r.downed))
    if (d.cause) causes.set(d.cause, (causes.get(d.cause) ?? 0) + 1);
  const worst = [...causes].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (worst)
    return t("raid.tip.attack", {
      attack: attackName(worst),
      tip: attackTip(worst),
    });
  if (r.boss === "storm-twins") return t("raid.tip.storm-twins");
  if (r.boss === "emberwing") return t("raid.tip.emberwing");
  if (r.boss === "prismatail") return t("raid.tip.prismatail");
  if (r.boss === "somnara") return t("raid.tip.somnara");
  const later = Object.values(r.contributions ?? {}).some((c) => c.pillars > 0);
  if (r.boss === "gloomshade")
    return later ? t("raid.tip.gloomshade.later") : t("raid.tip.gloomshade");
  if (r.boss === "tidewyrm")
    return later ? t("raid.tip.tidewyrm.later") : t("raid.tip.tidewyrm");
  return later ? t("raid.tip.grumblecrag.later") : t("raid.tip.grumblecrag");
}
