import {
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
