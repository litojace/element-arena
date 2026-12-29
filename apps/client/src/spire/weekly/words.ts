/** The weekly challenge's rules and difficulties, in the player's language. */
import type { SpireSetDifficulty } from "../../../../../packages/shared/src/spire-floor-set";
import {
  SPIRE_WEEKLY_RULES,
  type SpireWeeklyRule,
  type SpireWeeklyRuleDef,
} from "../../../../../packages/shared/src/spire-weekly";
import { t } from "../../i18n";

export const weeklyRuleName = (rule: SpireWeeklyRule) =>
  t(`weekly.rule.${rule}.name`);
/** What the rule does, with its own numbers. */
export function weeklyRuleLine(rule: SpireWeeklyRule) {
  const { climbers, echoes }: SpireWeeklyRuleDef = SPIRE_WEEKLY_RULES[rule];
  return t(`weekly.rule.${rule}.line`, {
    ult: climbers.ult ?? 1,
    guard: echoes.guard ?? 0,
  });
}
export const weeklyLevelName = (level: SpireSetDifficulty) =>
  t(level === "hard" ? "weekly.hard" : "weekly.normal");
