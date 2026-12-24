import type { Snapshot } from "@arena/shared";
import {
  isRaider,
  raidSoloRevive,
  type RaidBossId,
  type RaidVariant,
} from "../../../packages/shared/src/raid";
import { t } from "./i18n";

/**
 * Solo raiders get one self-revive, except against ★★★ bosses and Ascendant
 * forms: there one knockout ends the run (the boss tier table,
 * `raidSoloRevive`, which the server uses too). Every screen that offers or
 * starts a solo raid says so before the fight.
 */
export const soloRevives = (boss: RaidBossId, variant?: RaidVariant) =>
  !!raidSoloRevive(boss, variant);
export const SOLO_NO_REVIVE = t("raid.solo.noRevive");

/** One person's raid with nobody beside them (a story Keeper's has allies). */
const foughtAlone = ({ raid, players }: Pick<Snapshot, "raid" | "players">) =>
  raid?.partySize === 1 && players.filter(isRaider).length === 1;

/**
 * What a raid's briefing says of a knockout: who can get you up again
 * (`meta`), and whether to warn that nobody can (`warn`). The boss of a story
 * Keeper stage is tuned for one person (`partySize` 1), but the allies there
 * get you up like any raider: the warning told those players that one
 * knockout ended the run (24 Dec 2026).
 */
export function knockoutNote(state: Pick<Snapshot, "raid" | "players">) {
  if (!state.raid || !foughtAlone(state))
    return { meta: "raid.brief.meta.team", warn: false } as const;
  return soloRevives(state.raid.boss, state.raid.variant)
    ? ({ meta: "raid.brief.meta.soloRevive", warn: false } as const)
    : ({ meta: "raid.brief.meta.solo", warn: true } as const);
}
